export const SEGURIDAD = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
  'strict-transport-security': 'max-age=31536000',
};

export function respuesta(estado, cuerpo) {
  if (cuerpo === undefined) return { statusCode: estado, headers: { ...SEGURIDAD } };
  return {
    statusCode: estado,
    headers: { ...SEGURIDAD, 'content-type': 'application/json' },
    body: JSON.stringify(cuerpo),
  };
}
