import { gzipSync } from 'node:zlib';

const MINIMO = 1400;

export function comprimir(evento, respuesta) {
  const acepta = String((evento.headers && evento.headers['accept-encoding']) || '');
  if (!respuesta.body || respuesta.body.length < MINIMO || !/\bgzip\b/.test(acepta)) return respuesta;
  return {
    ...respuesta,
    headers: { ...respuesta.headers, 'content-encoding': 'gzip', vary: 'accept-encoding' },
    body: gzipSync(respuesta.body).toString('base64'),
    isBase64Encoded: true,
  };
}
