import { CONTRASENA_FLOJA, contrasenaFloja, contrasenaValida } from './contrasena';
import { pareceCodigo } from './seguro';

export function reglasContrasena(texto, usuario = '') {
  return [
    { id: 'largo', texto: '10 caracteres o más', cumple: texto.length >= 10 },
    { id: 'numero', texto: 'Al menos un número', cumple: /[0-9]/.test(texto) },
    { id: 'dificil', texto: 'Difícil de adivinar', cumple: texto.length >= 10 && !contrasenaFloja(texto, usuario) },
  ];
}

export function fallosEntrar({ usuario, contrasena }) {
  const f = {};
  if (!usuario.trim()) f.usuario = 'Escribe tu usuario';
  if (!contrasena) f.contrasena = 'Escribe tu contraseña';
  return f;
}

export function fallosRegistro({ nombre, usuario, contrasena, repetir, edad, privacidad }) {
  const f = {};
  if (!nombre.trim()) f.nombre = 'Escribe cómo te llamas';
  else if (pareceCodigo(nombre)) f.nombre = 'El nombre no puede llevar código ni símbolos como < > { }';
  if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(usuario.trim()))
    f.usuario = 'El usuario debe tener de 3 a 20 letras o números, sin espacios';
  if (!contrasenaValida(contrasena)) f.contrasena = 'La contraseña debe tener al menos 10 caracteres y un número';
  else if (contrasenaFloja(contrasena, usuario)) f.contrasena = CONTRASENA_FLOJA;
  if (!repetir) f.repetir = 'Escribe la contraseña otra vez';
  else if (contrasena !== repetir) f.repetir = 'Las contraseñas no coinciden';
  if (!edad) f.edad = 'Tienes que tener 14 años o más para registrarte';
  if (!privacidad) f.privacidad = 'Tienes que aceptar la política de privacidad y las condiciones de uso';
  return f;
}
