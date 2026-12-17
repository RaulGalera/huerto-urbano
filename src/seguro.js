function tieneControl(texto) {
  for (const ch of texto) {
    const c = ch.charCodeAt(0);
    if ((c < 32 && c !== 9 && c !== 10 && c !== 13) || c === 127) return true;
  }
  return false;
}

const PATRONES = [
  /[<>{}`\\]/,
  { test: tieneControl },
  /\b(javascript|vbscript|data)\s*:/i,
  /\bon[a-z]+\s*=/i,
  /\$\(/,
  /^\s*[=@]/,
  /;\s*(drop|delete|insert|update|select|alter|truncate)\s/i,
  /'\s*or\s+'?\d+'?\s*=\s*'?\d+/i,
];

export const AVISO_CODIGO = 'no puede llevar código ni los símbolos < > { } ` \\';

export function pareceCodigo(texto) {
  if (typeof texto !== 'string' || !texto) return false;
  return PATRONES.some((p) => p.test(texto));
}

export function errorTexto(etiqueta, texto) {
  return pareceCodigo(texto) ? etiqueta + ' ' + AVISO_CODIGO : null;
}
