export const CONTRASENA_FLOJA = 'Esa contraseña es fácil de adivinar, prueba con otra';

const COMUNES = [
  'abc',
  'abcdef',
  'admin',
  'administrador',
  'contrasena',
  'contraseña',
  'huerto',
  'huertourbano',
  'password',
  'qwerty',
  'qwertyuiop',
  'tequiero',
  'usuario',
];

export function contrasenaValida(texto) {
  return typeof texto === 'string' && texto.length >= 10 && /[0-9]/.test(texto);
}

export function contrasenaFloja(texto, usuario = '') {
  const clave = texto.toLowerCase();
  const nombre = usuario.trim().toLowerCase();
  if (nombre.length >= 4 && clave.includes(nombre)) return true;
  if (/^[0-9]+$/.test(clave) || new Set(clave).size < 4) return true;
  return COMUNES.includes(clave.replace(/[^a-zñ]+$/, ''));
}
