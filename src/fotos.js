import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export const MAX_FOTOS = 6;
export const MAX_LADO = 1000;
const PREFIJO = 'huerto_foto_';
const memoria = new Map();

export function puedeUsarCamara() {
  return Platform.OS !== 'web';
}

export function tamanoNuevo(ancho, alto, max = MAX_LADO) {
  if (!ancho || !alto || Math.max(ancho, alto) <= max) return null;
  return ancho >= alto ? { width: max } : { height: max };
}

export async function elegirFoto({ camara = false, cuadrada = false } = {}) {
  if (camara) {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) throw new Error('sin permiso');
  }
  const abrir = camara ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const r = await abrir({
    mediaTypes: ['images'],
    quality: 1,
    allowsEditing: Platform.OS !== 'web',
    aspect: cuadrada ? [1, 1] : [4, 3],
  });
  if (!r || r.canceled || !r.assets || !r.assets.length) return null;
  const a = r.assets[0];
  const contexto = ImageManipulator.manipulate(a.uri);
  const t = tamanoNuevo(a.width, a.height);
  if (t) contexto.resize(t);
  const imagen = await contexto.renderAsync();
  const final = await imagen.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
  return 'data:image/jpeg;base64,' + final.base64;
}

export function fotoEnMemoria(id) {
  return memoria.get(id) || null;
}

export async function guardarFotoLocal(id, datos) {
  memoria.set(id, datos);
  try {
    await AsyncStorage.setItem(PREFIJO + id, datos);
  } catch {
    return false;
  }
  return true;
}

export async function leerFotoLocal(id) {
  if (memoria.has(id)) return memoria.get(id);
  const datos = await AsyncStorage.getItem(PREFIJO + id);
  if (datos) memoria.set(id, datos);
  return datos;
}

export async function borrarFotoLocal(id) {
  memoria.delete(id);
  await AsyncStorage.removeItem(PREFIJO + id);
}

export function cambiosDeFotos(antes = [], despues = []) {
  return { quitadas: antes.filter((id) => !despues.includes(id)) };
}
