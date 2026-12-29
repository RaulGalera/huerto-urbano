import { cargarAparte, cargarEnRatosLibres } from '../componentes/cargarAparte';

const TRAS_ABRIR = 1000;

export const Admin = cargarAparte(() => import('./Admin'));
export const Calendario = cargarAparte(() => import('./Calendario'));
export const Compartir = cargarAparte(() => import('./Compartir'));
export const Diagnostico = cargarAparte(() => import('./Diagnostico'));
export const Diario = cargarAparte(() => import('./Diario'));
export const Etiquetas = cargarAparte(() => import('./Etiquetas'));
export const Guia = cargarAparte(() => import('./Guia'));
export const Legal = cargarAparte(() => import('./Legal'));
export const Ods = cargarAparte(() => import('./Ods'));
export const Perfil = cargarAparte(() => import('./Perfil'));
export const Plano = cargarAparte(() => import('./Plano'));
export const Repetir = cargarAparte(() => import('./Repetir'));
export const Sensores = cargarAparte(() => import('./Sensores'));

const POR_USO = [
  Guia,
  Plano,
  Perfil,
  Calendario,
  Diagnostico,
  Diario,
  Repetir,
  Compartir,
  Etiquetas,
  Sensores,
  Ods,
  Legal,
  Admin,
];

function alQuedarLibre(seguir) {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(seguir, { timeout: 2000 });
  else setTimeout(seguir, 50);
}

export function prepararPantallas() {
  const espera = setTimeout(() => cargarEnRatosLibres(POR_USO, alQuedarLibre), TRAS_ABRIR);
  return () => clearTimeout(espera);
}
