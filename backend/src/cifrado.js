import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

function claveDe(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-f]{64}$/i.test(hex)) throw new Error('Falta la clave de cifrado de IoT');
  return Buffer.from(hex, 'hex');
}

export function hayClave(hex) {
  return typeof hex === 'string' && /^[0-9a-f]{64}$/i.test(hex);
}

export function cifrar(texto, hex) {
  const iv = randomBytes(12);
  const cifrador = createCipheriv('aes-256-gcm', claveDe(hex), iv);
  const datos = Buffer.concat([cifrador.update(String(texto), 'utf8'), cifrador.final()]);
  return [iv, cifrador.getAuthTag(), datos].map((b) => b.toString('base64')).join('.');
}

export function descifrar(cifrado, hex) {
  const [iv, etiqueta, datos] = String(cifrado)
    .split('.')
    .map((p) => Buffer.from(p, 'base64'));
  const descifrador = createDecipheriv('aes-256-gcm', claveDe(hex), iv, { authTagLength: 16 });
  descifrador.setAuthTag(etiqueta);
  return Buffer.concat([descifrador.update(datos), descifrador.final()]).toString('utf8');
}
