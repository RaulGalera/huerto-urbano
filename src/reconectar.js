import { AppState, Platform } from 'react-native';

export const REFRESCO = 60000;
const PRIMERA_ESPERA = 10000;
const ESPERA_MAXIMA = 300000;

export function esperaDe(intento) {
  return Math.min(PRIMERA_ESPERA * 2 ** Math.max(0, intento - 1), ESPERA_MAXIMA);
}

export function alVolver(hacer) {
  const estado = AppState.addEventListener('change', (e) => e === 'active' && hacer());
  const web = Platform.OS === 'web' && typeof window !== 'undefined';
  if (web) window.addEventListener('online', hacer);
  return () => {
    estado.remove();
    if (web) window.removeEventListener('online', hacer);
  };
}
