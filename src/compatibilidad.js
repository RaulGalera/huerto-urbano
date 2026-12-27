import { sonIguales } from './modelo';

const CAMPOS_NUEVOS = { siembras: ['variedad', 'fotos', 'origen'], cosechas: ['fotos'] };
const LISTAS_NUEVAS = ['semillas'];

function campoDesconocido(e) {
  const m = e && e.estado === 400 ? /^Campo no permitido: (\w+)$/.exec(e.message) : null;
  return m ? m[1] : null;
}

function esNuevo(tipo, campo) {
  return (CAMPOS_NUEVOS[tipo] || []).includes(campo);
}

function sinCampo(item, campo) {
  return Object.fromEntries(Object.entries(item).filter(([k]) => k !== campo));
}

function partes(op) {
  return String(op.ruta || '')
    .split('?')[0]
    .split('/')
    .filter(Boolean);
}

function listaDesconocida(op, e) {
  if (!e) return null;
  const [tipo] = partes(op);
  if (tipo !== 'importar')
    return e.estado === 404 && e.message === 'Ruta no encontrada' && LISTAS_NUEVAS.includes(tipo) ? tipo : null;
  const m = e.estado === 400 ? /^Lista no permitida: (\w+)$/.exec(e.message) : null;
  return m && LISTAS_NUEVAS.includes(m[1]) ? m[1] : null;
}

function guardadosDeListas(op, faltan) {
  const [tipo, id] = partes(op);
  const r = {};
  if (tipo === 'importar') {
    LISTAS_NUEVAS.forEach((l) =>
      ((op.cuerpo && op.cuerpo[l]) || []).forEach((x) => (r[l + '/' + x.id] = faltan.includes(l) ? x : null)),
    );
  } else if (LISTAS_NUEVAS.includes(tipo) && id) {
    r[tipo + '/' + id] = op.metodo === 'PUT' && faltan.includes(tipo) ? { ...op.cuerpo, id } : null;
  }
  return r;
}

function elementosDe(op) {
  const [tipo, id] = partes(op);
  if (tipo === 'importar')
    return Object.keys(CAMPOS_NUEVOS).flatMap((l) => ((op.cuerpo && op.cuerpo[l]) || []).map((item) => ({ l, item })));
  return CAMPOS_NUEVOS[tipo] && op.metodo === 'PUT' ? [{ l: tipo, item: { ...op.cuerpo, id } }] : [];
}

function quitar(op, cuerpo, campo) {
  const [tipo] = partes(op);
  if (tipo !== 'importar') return esNuevo(tipo, campo) && campo in cuerpo ? sinCampo(cuerpo, campo) : null;
  const listas = Object.keys(CAMPOS_NUEVOS).filter(
    (l) => esNuevo(l, campo) && (cuerpo[l] || []).some((x) => campo in x),
  );
  if (!listas.length) return null;
  return { ...cuerpo, ...Object.fromEntries(listas.map((l) => [l, cuerpo[l].map((x) => sinCampo(x, campo))])) };
}

export async function mandarCompatible(nube, op) {
  const quitados = [];
  const faltan = [];
  let cuerpo = op.cuerpo;
  for (;;) {
    try {
      await nube.api(op.metodo, op.ruta, cuerpo);
      break;
    } catch (e) {
      const lista = listaDesconocida(op, e);
      if (lista && !faltan.includes(lista)) {
        faltan.push(lista);
        if (partes(op)[0] !== 'importar') break;
        cuerpo = sinCampo(cuerpo, lista);
        continue;
      }
      const campo = campoDesconocido(e);
      const menos = campo && cuerpo ? quitar(op, cuerpo, campo) : null;
      if (!menos) throw e;
      quitados.push(campo);
      cuerpo = menos;
      if (op.actual && sonIguales(cuerpo, op.actual)) break;
    }
  }
  const r = guardadosDeListas(op, faltan);
  elementosDe(op).forEach(({ l, item }) => {
    const campos = Object.fromEntries(
      quitados.filter((c) => esNuevo(l, c) && c in item && item[c] !== '').map((c) => [c, item[c]]),
    );
    r[l + '/' + item.id] = Object.keys(campos).length ? campos : null;
  });
  return r;
}

export function juntarGuardados(guardados, nuevos) {
  const r = { ...guardados, ...nuevos };
  Object.keys(r).forEach((k) => r[k] === null && delete r[k]);
  return r;
}

export function completar(remotos, guardados) {
  const datos = { ...remotos };
  const quedan = {};
  const pendientes = [];
  Object.entries(guardados).forEach(([clave, campos]) => {
    const [tipo, id] = clave.split('/');
    const item = (datos[tipo] || []).find((x) => x.id === id);
    if (!item && LISTAS_NUEVAS.includes(tipo)) {
      datos[tipo] = [...(datos[tipo] || []), campos];
      quedan[clave] = campos;
      pendientes.push({ metodo: 'PUT', ruta: '/' + clave, cuerpo: campos });
    }
    if (!item || LISTAS_NUEVAS.includes(tipo)) return;
    const faltan = Object.fromEntries(Object.entries(campos).filter(([c]) => item[c] === undefined));
    if (!Object.keys(faltan).length) return;
    const entero = { ...item, ...faltan };
    datos[tipo] = datos[tipo].map((x) => (x.id === id ? entero : x));
    quedan[clave] = faltan;
    pendientes.push({ metodo: 'PUT', ruta: '/' + clave, cuerpo: entero, antes: item });
  });
  return { datos, quedan, pendientes };
}
