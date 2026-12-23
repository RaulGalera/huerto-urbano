import { Platform } from 'react-native';

const PARAMETRO = 'parcela';

export function esDireccionWeb(direccion) {
  return /^https?:\/\/[^/\s]+/.test(direccion || '');
}

export function direccionWeb() {
  const fija = process.env.EXPO_PUBLIC_WEB_URL || '';
  if (esDireccionWeb(fija)) return fija.replace(/\/+$/, '');
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.location) return null;
  return esDireccionWeb(window.location.origin) ? window.location.origin : null;
}

export function enlaceParcela(id, base = direccionWeb()) {
  return base ? base + '/?' + PARAMETRO + '=' + encodeURIComponent(id) : null;
}

export function parcelaDelEnlace(busqueda) {
  const id = new URLSearchParams(busqueda || '').get(PARAMETRO);
  return id && /^[A-Za-z0-9_-]{1,40}$/.test(id) ? id : null;
}

export function parcelaEscaneada() {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.location) return null;
  return parcelaDelEnlace(window.location.search);
}

export function olvidarEscaneo() {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.history) return;
  window.history.replaceState(null, '', window.location.pathname);
}
