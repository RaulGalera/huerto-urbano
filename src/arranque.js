import { Platform } from 'react-native';
import { tieneDatos } from './modelo';
import { direccionSegura } from './enlaces';

const SESION = 'huerto_nube_sesion';
const PRUEBA = 'huerto_datos_invitado';
const SIN_SUBIR = ['huerto_pendientes_', 'huerto_rechazados_', 'huerto_sin_subir_'];

function hayAlgo(texto) {
  try {
    const v = JSON.parse(texto);
    return Boolean(v) && Object.keys(v).length > 0;
  } catch {
    return true;
  }
}

function faltaPorSubir(almacen) {
  const claves = Array.from({ length: almacen.length }, (_, i) => almacen.key(i));
  if (claves.some((c) => SIN_SUBIR.some((p) => c.startsWith(p)) && hayAlgo(almacen.getItem(c)))) return true;
  const prueba = almacen.getItem(PRUEBA);
  if (prueba === null) return false;
  try {
    return tieneDatos(JSON.parse(prueba));
  } catch {
    return true;
  }
}

export function pasarASegura(ventana = window) {
  const destino = direccionSegura(ventana.location);
  if (!destino) return false;
  try {
    if (faltaPorSubir(ventana.localStorage)) return false;
    ventana.localStorage.removeItem(SESION);
  } catch {
    return false;
  }
  ventana.location.replace(destino);
  return true;
}

export function puedeArrancar(
  ventana = typeof window === 'undefined' ? undefined : window,
  web = Platform.OS === 'web',
) {
  if (!web || !ventana || !ventana.location) return true;
  if (ventana.top !== ventana.self) {
    const hueco = ventana.document.getElementById('root');
    if (hueco) hueco.textContent = 'Huerto Urbano no se puede abrir dentro de otra página.';
    return false;
  }
  return !pasarASegura(ventana);
}
