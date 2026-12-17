export function contrasenaValida(texto) {
  return typeof texto === 'string' && texto.length >= 10 && /[0-9]/.test(texto);
}
