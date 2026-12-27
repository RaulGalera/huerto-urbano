import { Fallo } from './fallo.js';
import { esNombre } from './validar.js';

export const BAJA = 'BAJA';

export function pkDe(sub) {
  return 'U#' + sub;
}

export function pkBaja(sub) {
  return 'BAJA#' + sub;
}

export function pkFotos(pk) {
  return 'F#' + pk.slice(2);
}

export function segundos(iso) {
  return Math.floor(Date.parse(iso) / 1000);
}

function gruposDe(claims) {
  const g = claims['cognito:groups'];
  if (Array.isArray(g)) return g;
  if (typeof g === 'string')
    return g
      .replace(/[[\]]/g, '')
      .split(/[\s,]+/)
      .filter(Boolean);
  return [];
}

function proveedorDe(claims) {
  const texto = String(claims.identities || '');
  return /"providerName"\s*:\s*"Google"/.test(texto) ? 'google' : undefined;
}

export function quienEs(evento) {
  const claims =
    evento.requestContext &&
    evento.requestContext.authorizer &&
    evento.requestContext.authorizer.jwt &&
    evento.requestContext.authorizer.jwt.claims;
  if (!claims || !claims.sub) throw new Fallo(401, 'Falta iniciar sesión');
  const usuario = claims['cognito:username'] || claims.username || claims.sub;
  return {
    sub: claims.sub,
    pk: pkDe(claims.sub),
    usuario,
    nombre: claims.name,
    admin: gruposDe(claims).includes('admin'),
    emitido: Number(claims.iat),
    proveedor: proveedorDe(claims),
  };
}

export function soloAdmin(yo) {
  if (!yo.admin) throw new Fallo(403, 'Solo para administradores');
}

export async function perfilDe(yo, almacen, ahora) {
  const guardado = await almacen.leer(yo.pk, 'PERFIL');
  if (!guardado && (await almacen.leer(pkBaja(yo.sub), BAJA))) throw new Fallo(401, 'Esa cuenta se ha borrado');
  if (guardado && yo.emitido <= guardado.rolDesde) yo.admin = guardado.rol === 'admin';
  const rol = yo.admin ? 'admin' : 'usuario';
  if (guardado && guardado.rol === rol) return guardado;
  const perfil = guardado
    ? { ...guardado, rol }
    : { usuario: yo.usuario, nombre: esNombre(yo.nombre) ? yo.nombre.trim() : yo.usuario, rol, creado: ahora() };
  if (!guardado && yo.proveedor) perfil.proveedor = yo.proveedor;
  await almacen.escribir(yo.pk, 'PERFIL', perfil);
  return perfil;
}
