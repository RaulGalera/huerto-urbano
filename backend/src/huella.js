import { createHash } from 'node:crypto';

function ordenado(valor) {
  if (Array.isArray(valor)) return valor.map(ordenado);
  if (!valor || typeof valor !== 'object') return valor;
  const claves = Object.keys(valor).sort();
  return Object.fromEntries(claves.map((c) => [c, ordenado(valor[c])]));
}

function soloAscii(texto) {
  return texto.replace(/[^ -~]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

export function huellaDe(elemento) {
  return createHash('sha256')
    .update(soloAscii(JSON.stringify(ordenado(elemento))))
    .digest('hex');
}
