export const VERSION_LEGAL = '2026-12-22.2';

export function faltaAceptar(usuario) {
  if (!usuario) return false;
  if (!usuario.legal) return usuario.proveedor === 'google';
  return usuario.legal.version !== VERSION_LEGAL;
}

export const RESPONSABLE = {
  nombre: 'Huerto Urbano',
  email: 'raulgalera67@gmail.com',
};
