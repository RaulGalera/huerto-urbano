import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export const NATIVO = Platform.OS !== 'web';

let reducir = null;
const oyentes = new Set();

function poner(valor) {
  reducir = Boolean(valor);
  oyentes.forEach((f) => f());
}

function iniciar() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const consulta = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducir = consulta.matches;
    if (consulta.addEventListener) consulta.addEventListener('change', (e) => poner(e.matches));
    return;
  }
  Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
    .then(poner)
    .catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', poner);
}

iniciar();

function suscribir(f) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

export function useAnimar() {
  return useSyncExternalStore(
    suscribir,
    () => reducir === false,
    () => false,
  );
}
