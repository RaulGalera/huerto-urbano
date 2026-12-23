import { Platform } from 'react-native';

export function alCambiarEnOtra(clave, accion) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.addEventListener) return () => {};
  const oir = (e) => {
    if (e.key === clave && e.newValue) accion(e.newValue);
  };
  window.addEventListener('storage', oir);
  return () => window.removeEventListener('storage', oir);
}
