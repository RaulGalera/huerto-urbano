import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { MAX_FOTOS } from './modelo';

export { MAX_FOTOS };
export const MAX_FOTOS_CUENTA = 100;
const CON_FOTOS = ['parcelas', 'siembras', 'cosechas'];
export const MAX_LADO = 1000;
const PREFIJO = 'huerto_foto_';
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const EXTENSIONES = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'];
export const NO_ES_FOTO = 'no-es-foto';
const memoria = new Map();

export function puedeUsarCamara() {
  return Platform.OS !== 'web';
}

export function tamanoNuevo(ancho, alto, max = MAX_LADO) {
  if (!ancho || !alto || Math.max(ancho, alto) <= max) return null;
  return ancho >= alto ? { width: max } : { height: max };
}

function errorNoFoto() {
  const e = new Error('Solo se pueden subir fotos');
  e.code = NO_ES_FOTO;
  return e;
}

export function esFotoValida(a) {
  if (!a || !a.uri) return false;
  if (a.type && a.type !== 'image') return false;
  const tipo = (a.mimeType || '').toLowerCase();
  if (tipo && !TIPOS_FOTO.includes(tipo)) return false;
  if (a.uri.startsWith('data:') && !TIPOS_FOTO.some((x) => a.uri.startsWith('data:' + x + ';'))) return false;
  const nombre = (a.fileName || '').toLowerCase();
  if (nombre && nombre.includes('.') && !EXTENSIONES.includes(nombre.split('.').pop())) return false;
  return Boolean(a.width && a.height);
}

export function esJpegBase64(b64) {
  return typeof b64 === 'string' && b64.startsWith('/9j/') && /^[A-Za-z0-9+/]+={0,2}$/.test(b64);
}

export function mensajeFoto(error, camara) {
  if (error && error.code === NO_ES_FOTO) return 'Solo se pueden subir fotos (JPG, PNG, WebP o HEIC)';
  return camara ? 'No se pudo usar la cámara. Revisa el permiso.' : 'No se pudo abrir la foto';
}

export async function elegirFoto({ camara = false, cuadrada = false, alElegir = () => {} } = {}) {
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
  if (!esFotoValida(a)) throw errorNoFoto();
  alElegir();
  const contexto = ImageManipulator.manipulate(a.uri);
  const t = tamanoNuevo(a.width, a.height);
  if (t) contexto.resize(t);
  const imagen = await contexto.renderAsync();
  const final = await imagen.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
  if (!esJpegBase64(final.base64)) throw errorNoFoto();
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

export async function vaciarCopiasDeFotos(conservar = []) {
  const claves = (await AsyncStorage.getAllKeys()).filter(
    (c) => c.startsWith(PREFIJO) && !conservar.includes(c.slice(PREFIJO.length)),
  );
  await AsyncStorage.multiRemove(claves);
}

export function fotosEnUso(datos) {
  return CON_FOTOS.flatMap((tipo) => (datos[tipo] || []).flatMap((x) => x.fotos || []));
}

export function prepararFotos(item, antes, { subirFoto, quitarFoto }) {
  const { fotos: elegidas, ...resto } = item;
  const fotos = (elegidas || []).map((f) => (typeof f === 'string' ? f : subirFoto(f.datos)));
  ((antes && antes.fotos) || []).filter((id) => !fotos.includes(id)).forEach(quitarFoto);
  return fotos.length ? { ...resto, fotos } : resto;
}
