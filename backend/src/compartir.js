import { randomInt } from 'node:crypto';
import { Fallo } from './fallo.js';
import { esId } from './validar.js';

export const MAX_MIEMBROS = 20;
export const MAX_HUERTOS = 10;
export const MAX_FALLOS_DIA = 10;
export const DIAS_INVITACION = 7;
export const SOLO_DUENO = ['parcelas', 'temporadas'];

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LARGO = 8;
const INVITACION = 'INVITACION';
const FALLOS = 'FALLOS_UNIRSE';

export function nuevoCodigo(azar = randomInt) {
  let codigo = '';
  for (let i = 0; i < LARGO; i++) codigo += LETRAS[azar(LETRAS.length)];
  return codigo;
}

export function limpiarCodigo(v) {
  if (typeof v !== 'string') throw new Fallo(400, 'El código no es válido');
  const codigo = v.replace(/[\s-]/g, '').toUpperCase();
  if (codigo.length !== LARGO || [...codigo].some((c) => !LETRAS.includes(c)))
    throw new Fallo(400, 'El código no es válido');
  return codigo;
}

export function esFilaCompartir(sk) {
  return sk === INVITACION || sk === FALLOS || sk.startsWith('MIEMBRO#') || sk.startsWith('HUERTO#');
}

function pkDe(sub) {
  return 'U#' + sub;
}

function pkInvitacion(codigo) {
  return 'INV#' + codigo;
}

function sumarDias(iso, dias) {
  return new Date(Date.parse(iso) + dias * 86400000).toISOString();
}

function nombreDe(perfil, sub) {
  return (perfil && (perfil.nombre || perfil.usuario)) || sub;
}

function respuesta(estado, cuerpo) {
  return { estado, cuerpo };
}

export async function duenoDe(almacen, yo, huerto) {
  if (huerto === undefined || huerto === yo.sub) return null;
  if (!esId(huerto)) throw new Fallo(400, 'El huerto no es válido');
  if (!(await almacen.leer(pkDe(huerto), 'MIEMBRO#' + yo.sub))) throw new Fallo(403, 'No tienes acceso a ese huerto');
  return pkDe(huerto);
}

export async function limpiarCompartir(almacen, pk, filas) {
  const sub = pk.slice(2);
  for (const f of filas) {
    if (f.sk.startsWith('MIEMBRO#')) await almacen.borrar(pkDe(f.sk.slice(8)), 'HUERTO#' + sub);
    if (f.sk.startsWith('HUERTO#')) await almacen.borrar(pkDe(f.sk.slice(7)), 'MIEMBRO#' + sub);
    if (f.sk === INVITACION && f.datos && f.datos.codigo) await almacen.borrar(pkInvitacion(f.datos.codigo), 'INV');
  }
}

export async function avisarNombre(almacen, yo, perfil) {
  const nombre = nombreDe(perfil, yo.sub);
  for (const f of await almacen.leerTodo(yo.pk)) {
    const [tipo, otro] = f.sk.split('#');
    if (tipo !== 'MIEMBRO' && tipo !== 'HUERTO') continue;
    const sk = (tipo === 'MIEMBRO' ? 'HUERTO#' : 'MIEMBRO#') + yo.sub;
    const fila = await almacen.leer(pkDe(otro), sk);
    if (fila && fila.nombre !== nombre) await almacen.escribir(pkDe(otro), sk, { ...fila, nombre });
  }
}

function segundos(iso) {
  return Math.floor(Date.parse(iso) / 1000);
}

async function invitacionVigente(almacen, yo, ahora) {
  const inv = await almacen.leer(yo.pk, INVITACION);
  if (!inv || inv.caduca <= ahora()) return null;
  return inv;
}

async function quitarInvitacion(almacen, yo) {
  const inv = await almacen.leer(yo.pk, INVITACION);
  if (inv) await almacen.borrar(pkInvitacion(inv.codigo), 'INV');
  await almacen.borrar(yo.pk, INVITACION);
}

async function apuntarFallo(almacen, yo, hoy) {
  const f = await almacen.leer(yo.pk, FALLOS);
  const n = f && f.dia === hoy ? f.n + 1 : 1;
  await almacen.escribir(yo.pk, FALLOS, { dia: hoy, n }, segundos(sumarDias(hoy, 2)));
}

async function unirse(yo, miPerfil, datos, deps) {
  const { almacen, ahora } = deps;
  const hoy = ahora().slice(0, 10);
  const fallos = await almacen.leer(yo.pk, FALLOS);
  if (fallos && fallos.dia === hoy && fallos.n >= MAX_FALLOS_DIA)
    throw new Fallo(429, 'Demasiados intentos, prueba mañana');
  const codigo = limpiarCodigo(datos && datos.codigo);
  const inv = await almacen.leer(pkInvitacion(codigo), 'INV');
  if (!inv || inv.caduca <= ahora()) {
    await apuntarFallo(almacen, yo, hoy);
    throw new Fallo(404, 'El código no existe o ha caducado');
  }
  if (inv.dueno === yo.sub) throw new Fallo(409, 'No puedes unirte a tu propio huerto');
  const pkDueno = pkDe(inv.dueno);
  const ya = await almacen.leer(yo.pk, 'HUERTO#' + inv.dueno);
  if (ya && (await almacen.leer(pkDueno, 'MIEMBRO#' + yo.sub))) return respuesta(200, ya);
  const propias = await almacen.leerTodo(yo.pk);
  if (!ya && propias.filter((f) => f.sk.startsWith('HUERTO#')).length >= MAX_HUERTOS)
    throw new Fallo(409, 'Ya estás en el máximo de ' + MAX_HUERTOS + ' huertos compartidos');
  const delDueno = await almacen.leerTodo(pkDueno);
  if (delDueno.filter((f) => f.sk.startsWith('MIEMBRO#')).length >= MAX_MIEMBROS)
    throw new Fallo(409, 'Ese huerto ya tiene el máximo de ' + MAX_MIEMBROS + ' personas');
  const perfilDueno = delDueno.find((f) => f.sk === 'PERFIL');
  const desde = ahora();
  const huerto = { id: inv.dueno, nombre: nombreDe(perfilDueno && perfilDueno.datos, inv.dueno), desde };
  await almacen.escribir(pkDueno, 'MIEMBRO#' + yo.sub, { id: yo.sub, nombre: nombreDe(miPerfil, yo.sub), desde });
  await almacen.escribir(yo.pk, 'HUERTO#' + inv.dueno, huerto);
  return respuesta(201, huerto);
}

export async function atenderCompartir(metodo, b, c, yo, miPerfil, cuerpo, deps) {
  const { almacen, ahora } = deps;
  if (!b && metodo === 'GET') {
    const filas = await almacen.leerTodo(yo.pk);
    const inv = await invitacionVigente(almacen, yo, ahora);
    const de = (prefijo) => filas.filter((f) => f.sk.startsWith(prefijo)).map((f) => f.datos);
    return respuesta(200, {
      invitacion: inv ? { codigo: inv.codigo, caduca: inv.caduca } : null,
      miembros: de('MIEMBRO#'),
      huertos: de('HUERTO#'),
    });
  }
  if (b === 'invitacion' && !c && metodo === 'POST') {
    await quitarInvitacion(almacen, yo);
    const crear = deps.nuevoCodigo || nuevoCodigo;
    let codigo = crear();
    for (let i = 0; (await almacen.leer(pkInvitacion(codigo), 'INV')) && i < 5; i++) codigo = crear();
    const caduca = sumarDias(ahora(), DIAS_INVITACION);
    await almacen.escribir(pkInvitacion(codigo), 'INV', { dueno: yo.sub, caduca }, segundos(caduca));
    await almacen.escribir(yo.pk, INVITACION, { codigo, caduca }, segundos(caduca));
    return respuesta(201, { codigo, caduca });
  }
  if (b === 'invitacion' && !c && metodo === 'DELETE') {
    await quitarInvitacion(almacen, yo);
    return respuesta(204);
  }
  if (b === 'unirse' && !c && metodo === 'POST') return unirse(yo, miPerfil, cuerpo(), deps);
  if ((b === 'miembros' || b === 'huertos') && c && metodo === 'DELETE') {
    if (!esId(c)) throw new Fallo(400, 'id no es un id válido');
    if (b === 'miembros') {
      await quitarInvitacion(almacen, yo);
      await almacen.borrar(yo.pk, 'MIEMBRO#' + c);
      await almacen.borrar(pkDe(c), 'HUERTO#' + yo.sub);
    } else {
      await almacen.borrar(yo.pk, 'HUERTO#' + c);
      await almacen.borrar(pkDe(c), 'MIEMBRO#' + yo.sub);
    }
    return respuesta(204);
  }
  throw new Fallo(404, 'Ruta no encontrada');
}
