import { en } from './textos/en';

export const IDIOMAS = [
  { id: 'es', texto: 'Español' },
  { id: 'en', texto: 'English' },
];

const textos = { en };

let actual = 'es';

export function ponerIdioma(id) {
  actual = IDIOMAS.some((i) => i.id === id) ? id : 'es';
  if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = actual;
}

export function idioma() {
  return actual;
}

export function t(texto) {
  if (actual === 'es') return texto;
  const d = textos[actual];
  return d && d[texto] !== undefined ? d[texto] : texto;
}

export function tError(texto) {
  const entero = t(texto);
  const corte = String(texto || '').indexOf(': ');
  if (entero !== texto || corte < 0) return entero;
  return t(texto.slice(0, corte)) + texto.slice(corte);
}

export function tieneTraduccion(texto) {
  return Object.keys(textos).every((x) => textos[x][texto] !== undefined);
}
