import AsyncStorage from '@react-native-async-storage/async-storage';
import { leerJson, leerTexto } from './lectura';
import { vacio } from './modelo';

export const CLAVE_ANTIGUA = 'huerto_datos_v1';

export function claveDatos(usuarioId) {
  return 'huerto_datos_' + usuarioId;
}

export async function leerDatos(usuarioId) {
  return { ...vacio, ...(await leerJson(claveDatos(usuarioId))) };
}

export async function llevarCopiaAntigua(clave) {
  const antiguo = await leerTexto(CLAVE_ANTIGUA);
  if (!antiguo) return;
  await AsyncStorage.setItem(clave, antiguo);
  await AsyncStorage.removeItem(CLAVE_ANTIGUA);
}

export async function datosLocalesDe(nombreUsuario) {
  const lista = await leerJson('huerto_usuarios', []);
  const cuenta = lista.find((u) => u.usuario.toLowerCase() === String(nombreUsuario).toLowerCase());
  return leerJson(cuenta ? claveDatos(cuenta.id) : CLAVE_ANTIGUA);
}
