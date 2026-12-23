import { Platform } from 'react-native';

export function estiloFoco(color) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  let etiqueta = document.getElementById('huerto-foco');
  if (!etiqueta) {
    etiqueta = document.createElement('style');
    etiqueta.id = 'huerto-foco';
    document.head.appendChild(etiqueta);
  }
  etiqueta.textContent =
    '*:focus-visible { outline: 3px solid ' +
    color +
    ' !important; outline-offset: 2px !important; }\n' +
    'input:focus-visible, textarea:focus-visible { outline-offset: 0 !important; }\n' +
    'input, textarea { scroll-margin: 64px 0; }\n' +
    '#contenido:focus-visible { outline: none !important; }\n' +
    '[data-caja] input:focus-visible { outline: none !important; }\n' +
    '[data-caja]:has(input:focus-visible) { outline: 3px solid ' +
    color +
    '; outline-offset: 0; }';
}

export function enfocar(id) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const destino = document.getElementById(id);
  if (destino) destino.focus();
}

export function recuperarFoco(id) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const actual = document.activeElement;
  if (!actual || actual === document.body) enfocar(id);
}

export function marcado(activo) {
  return Platform.OS === 'web' ? { 'aria-pressed': !!activo } : { 'aria-selected': !!activo };
}

export function conEspacio(accion) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (e) => {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        accion();
      }
    },
  };
}

export function conTeclado() {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}
