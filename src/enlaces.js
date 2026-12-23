import { Platform } from 'react-native';

const PARAMETRO = 'parcela';

export function esDireccionWeb(direccion) {
  return /^https?:\/\/[^/\s]+/.test(direccion || '');
}

export function direccionSegura({ protocol, hostname, search = '' }) {
  const s3 = /^([a-z0-9.-]+)\.s3-website[.-]([a-z0-9-]+)\.amazonaws\.com$/.exec(hostname || '');
  if (protocol !== 'http:' || !s3) return null;
  return 'https://' + s3[1] + '.s3.' + s3[2] + '.amazonaws.com/index.html' + search;
}

function sinPortada(hostname) {
  return /\.s3\.[a-z0-9-]+\.amazonaws\.com$/.test(hostname);
}

export function direccionWeb() {
  const fija = process.env.EXPO_PUBLIC_WEB_URL || '';
  if (esDireccionWeb(fija)) return fija.replace(/\/+$/, '');
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.location) return null;
  const { protocol, hostname, origin } = window.location;
  const segura = direccionSegura({ protocol, hostname });
  if (segura) return segura;
  if (!esDireccionWeb(origin)) return null;
  return sinPortada(hostname) ? origin + '/index.html' : origin;
}

export function enlaceParcela(id, base = direccionWeb()) {
  if (!base) return null;
  return base + (base.endsWith('.html') ? '?' : '/?') + PARAMETRO + '=' + encodeURIComponent(id);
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
