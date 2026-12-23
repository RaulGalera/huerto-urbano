import AsyncStorage from '@react-native-async-storage/async-storage';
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
  const texto = await AsyncStorage.getItem('huerto_usuarios');
  const lista = texto ? JSON.parse(texto) : [];
  const cuenta = lista.find((u) => u.usuario.toLowerCase() === String(nombreUsuario).toLowerCase());
  const datos = cuenta ? await AsyncStorage.getItem(claveDatos(cuenta.id)) : await AsyncStorage.getItem(CLAVE_ANTIGUA);
  return datos ? JSON.parse(datos) : null;
}
