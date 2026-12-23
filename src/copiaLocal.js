import { leerJson } from './lectura';
import { vacio } from './modelo';

export const CLAVE_ANTIGUA = 'huerto_datos_v1';

export function claveDatos(usuarioId) {
  return 'huerto_datos_' + usuarioId;
}

export async function leerDatos(usuarioId) {
  return { ...vacio, ...(await leerJson(claveDatos(usuarioId))) };
}

export async function datosLocalesDe(nombreUsuario) {
  const lista = await leerJson('huerto_usuarios', []);
  const cuenta = lista.find((u) => u.usuario.toLowerCase() === String(nombreUsuario).toLowerCase());
  return leerJson(cuenta ? claveDatos(cuenta.id) : CLAVE_ANTIGUA);
}
