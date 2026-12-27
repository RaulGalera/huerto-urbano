import { Fallo } from './fallo.js';
import { huellaDe } from './huella.js';
import { esId, validarElemento } from './validar.js';
import { respuesta } from './respuesta.js';
import { pkFotos } from './identidad.js';

export const MAX_FILAS_USUARIO = 5000;
export const CON_FOTOS = ['parcelas', 'siembras', 'cosechas'];
const CON_HIJOS = ['parcelas', 'temporadas', 'siembras'];

const PADRES = {
  siembras: { parcelaId: 'parcelas', temporadaId: 'temporadas' },
  riegos: { parcelaId: 'parcelas' },
  cosechas: { siembraId: 'siembras' },
  plagas: { parcelaId: 'parcelas' },
};

export function agrupar(filas) {
  const datos = {
    perfil: null,
    temporadas: [],
    parcelas: [],
    siembras: [],
    riegos: [],
    cosechas: [],
    plagas: [],
    semillas: [],
    ajustes: {},
  };
  filas.forEach((f) => {
    if (f.sk === 'PERFIL') datos.perfil = f.datos;
    else if (f.sk === 'AJUSTES') datos.ajustes = f.datos;
    else {
      const tipo = f.sk.split('#')[0];
      if (datos[tipo]) datos[tipo].push(f.datos);
    }
  });
  return datos;
}

function arrastrados(datos, tipo, id) {
  const sks = [tipo + '#' + id];
  let siembras = [];
  if (tipo === 'parcelas') {
    siembras = datos.siembras.filter((s) => s.parcelaId === id);
    datos.riegos.filter((r) => r.parcelaId === id).forEach((r) => sks.push('riegos#' + r.id));
    datos.plagas.filter((x) => x.parcelaId === id).forEach((x) => sks.push('plagas#' + x.id));
  }
  if (tipo === 'temporadas') siembras = datos.siembras.filter((s) => s.temporadaId === id);
  if (tipo === 'siembras') siembras = [{ id }];
  const ids = new Set(siembras.map((s) => s.id));
  siembras.forEach((s) => s.id !== id && sks.push('siembras#' + s.id));
  datos.cosechas.filter((c) => ids.has(c.siembraId)).forEach((c) => sks.push('cosechas#' + c.id));
  return sks;
}

async function comprobarHueco(almacen, pk) {
  if ((await almacen.contar(pk)) >= MAX_FILAS_USUARIO)
    throw new Fallo(409, 'Has llegado al máximo de ' + MAX_FILAS_USUARIO + ' registros');
}

async function comprobarPadres(almacen, pk, tipo, elemento) {
  for (const [campo, padre] of Object.entries(PADRES[tipo] || {})) {
    if (elemento[campo] === undefined) continue;
    if (!(await almacen.leer(pk, padre + '#' + elemento[campo])))
      throw new Fallo(409, 'No existe ' + campo.slice(0, -2) + ' con ese id');
  }
}

function fotosDe(datos, sks) {
  return sks.flatMap((sk) => {
    const [tipo, id] = sk.split('#');
    const elemento = CON_FOTOS.includes(tipo) && datos[tipo].find((x) => x.id === id);
    return (elemento && elemento.fotos) || [];
  });
}

async function queBorrar(almacen, pk, tipo, id) {
  if (CON_HIJOS.includes(tipo)) {
    const datos = agrupar(await almacen.leerTodo(pk));
    const sks = arrastrados(datos, tipo, id);
    return { sks, fotos: fotosDe(datos, sks) };
  }
  const sk = tipo + '#' + id;
  const elemento = CON_FOTOS.includes(tipo) ? await almacen.leer(pk, sk) : null;
  return { sks: [sk], fotos: (elemento && elemento.fotos) || [] };
}

async function guardarSiSigue(almacen, pk, sk, elemento, antes, huella) {
  const sigue = antes && huellaDe(antes) === huella && (await almacen.escribirSiIgual(pk, sk, elemento, antes));
  if (!sigue) throw new Fallo(412, 'Ha cambiado desde que lo leíste');
}

function conFotosDelDueno(elemento, antes) {
  const resto = { ...elemento };
  delete resto.fotos;
  return antes && antes.fotos ? { ...resto, fotos: antes.fotos } : resto;
}

export async function atenderTipo(metodo, a, b, pk, cuerpo, deps, invitado = false) {
  const { almacen, nuevoId } = deps;
  if (!b && metodo === 'GET') {
    const filas = await almacen.leerTodo(pk);
    return respuesta(
      200,
      filas.filter((f) => f.sk.startsWith(a + '#')).map((f) => f.datos),
    );
  }
  if (!b && metodo === 'POST') {
    const datos = cuerpo();
    const limpio = validarElemento(a, datos);
    let id = datos.id;
    if (id !== undefined && !esId(id)) throw new Fallo(400, 'id no es un id válido');
    if (id === undefined) id = nuevoId();
    else if (await almacen.leer(pk, a + '#' + id)) throw new Fallo(409, 'Ya existe un elemento con ese id');
    await comprobarHueco(almacen, pk);
    const elemento = invitado ? conFotosDelDueno({ id, ...limpio }) : { id, ...limpio };
    await comprobarPadres(almacen, pk, a, elemento);
    await almacen.escribir(pk, a + '#' + id, elemento);
    return respuesta(201, elemento);
  }
  if (b && metodo === 'PUT') {
    if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
    const datos = cuerpo();
    if (datos && datos.id !== undefined && datos.id !== b)
      throw new Fallo(400, 'El id del cuerpo no coincide con el de la ruta');
    const pedido = { id: b, ...validarElemento(a, datos) };
    await comprobarPadres(almacen, pk, a, pedido);
    const sk = a + '#' + b;
    const antes = await almacen.leer(pk, sk);
    if (!antes && !deps.huella) await comprobarHueco(almacen, pk);
    const elemento = invitado ? conFotosDelDueno(pedido, antes) : pedido;
    if (deps.huella) await guardarSiSigue(almacen, pk, sk, elemento, antes, deps.huella);
    else await almacen.escribir(pk, sk, elemento);
    return respuesta(200, elemento);
  }
  if (b && metodo === 'DELETE') {
    if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
    const { sks, fotos } = await queBorrar(almacen, pk, a, b);
    await almacen.borrarVarios(pk, sks);
    if (fotos.length) await almacen.borrarVarios(pkFotos(pk), [...new Set(fotos)]);
    return respuesta(204);
  }
  throw new Fallo(404, 'Ruta no encontrada');
}
