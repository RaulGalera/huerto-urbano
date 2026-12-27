import { mezclar, sonIguales } from './modelo';

const REINTENTAR = [401, 408, 429];

function nuevaClave() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function esPasajero(e) {
  return !e.estado || REINTENTAR.includes(e.estado) || e.estado >= 500;
}

function sinClave({ clave: _, ...op }) {
  return op;
}

function vueltosAtras(antes, { antes: previo, cuerpo }) {
  const claves = [...new Set([...Object.keys(previo), ...Object.keys(cuerpo)])];
  const vueltos = claves.filter((c) => !sonIguales(previo[c], cuerpo[c]) && sonIguales(antes[c], cuerpo[c]));
  return Object.fromEntries(vueltos.map((c) => [c, previo[c]]));
}

function antesDeLosDos(primera, segunda) {
  if (!primera.antes || !segunda.antes) return primera.antes;
  const antes = mezclar(segunda.antes, primera.cuerpo, primera.antes);
  return { ...antes, ...vueltosAtras(antes, segunda) };
}

export function crearCola({
  nube,
  mandar = (op) => nube.api(op.metodo, op.ruta, op.cuerpo),
  leer,
  guardar,
  rechazar,
  paraGuardar = (op) => op,
  alCambiar = () => {},
}) {
  const conocidas = new Set();
  const grabaciones = new Set();
  let ops = [];
  let enVuelo = null;
  let corriendo = null;
  let disco = Promise.resolve();

  async function leerDisco() {
    try {
      return await leer();
    } catch (e) {
      if (e instanceof SyntaxError) return [];
      throw e;
    }
  }

  async function sincronizar() {
    const enDisco = await leerDisco();
    const vivas = new Map(ops.map((op) => [op.clave, op]));
    const ajenas = enDisco.filter((op) => op.clave && !conocidas.has(op.clave));
    const mias = await Promise.all([...vivas.values()].map(paraGuardar));
    await guardar([...ajenas, ...mias]);
  }

  function aDisco() {
    disco = disco.then(sincronizar).catch((e) => console.warn('No se pudo guardar la cola: ' + e.message));
    return disco;
  }

  const lista = leerDisco()
    .then((guardadas) => {
      const previas = guardadas.map((op) => ({ ...op, clave: op.clave || nuevaClave() }));
      previas.forEach((op) => conocidas.add(op.clave));
      ops = [...previas, ...ops];
    })
    .catch((e) => console.warn('No se pudo leer la cola: ' + e.message));

  async function apartar(op, e) {
    if (!rechazar) return;
    try {
      await rechazar(sinClave(op), e);
    } catch (fallo) {
      console.warn('No se pudo guardar el cambio rechazado: ' + fallo.message);
    }
  }

  async function recorrer() {
    await lista;
    while (ops.length > 0) {
      const [op] = ops;
      enVuelo = op;
      try {
        await mandar(sinClave(op));
        grabaciones.forEach((g) => g.push(op));
      } catch (e) {
        if (esPasajero(e)) {
          enVuelo = null;
          corriendo = null;
          alCambiar(ops.length, e);
          return false;
        }
        await apartar(op, e);
      }
      enVuelo = null;
      ops = ops.filter((o) => o !== op);
      aDisco();
      alCambiar(ops.length, null);
    }
    corriendo = null;
    return true;
  }

  async function vaciar() {
    if (!corriendo) corriendo = recorrer();
    const ok = await corriendo;
    await disco;
    return ok;
  }

  async function enviarVarios(nuevas) {
    nuevas.forEach(apuntar);
    alCambiar(ops.length);
    lista.then(aDisco);
    await vaciar();
  }

  function apuntar(op) {
    const ultima = ops[ops.length - 1];
    if (ultima && ultima !== enVuelo && op.metodo === 'PUT' && ultima.metodo === 'PUT' && ultima.ruta === op.ruta) {
      const cambios = ultima.cambios && op.cambios ? { cambios: { ...ultima.cambios, ...op.cambios } } : {};
      ops = [...ops.slice(0, -1), { ...ultima, ...op, ...cambios, antes: antesDeLosDos(ultima, op) }];
      return;
    }
    const nueva = { ...op, clave: nuevaClave() };
    conocidas.add(nueva.clave);
    ops = [...ops, nueva];
  }

  return {
    enviar: (op) => enviarVarios([op]),
    enviarVarios,
    vaciar,
    pendientes: () => ops.map(sinClave),
    grabar() {
      const hechas = [];
      grabaciones.add(hechas);
      return {
        ver: () => [...hechas, ...ops].map(sinClave),
        cerrar: () => grabaciones.delete(hechas),
      };
    },
  };
}
