import { crearAlmacenMemoria } from '../src/almacen-memoria.js';
import { responder } from '../src/api.js';

export function crearEntorno(extra = {}) {
  const almacen = crearAlmacenMemoria();
  const borrados = [];
  const roles = [];
  let n = 0;
  const deps = {
    almacen,
    cuentas: {
      async borrar(u) {
        borrados.push(u);
      },
      async cambiarRol(u, rol) {
        roles.push([u, rol]);
      },
    },
    nuevoId: () => 'id' + n++,
    ahora: () => '2026-12-01T10:00:00.000Z',
    registrar: () => {},
    cognito: { region: 'us-east-1', cliente: 'cli1' },
    ...extra,
  };

  async function pedir(metodo, ruta, cuerpo, { sub = 'ana', usuario = 'ana', grupos, base64, extraClaims } = {}) {
    const claims = sub ? { sub, 'cognito:username': usuario, ...extraClaims } : null;
    if (claims && grupos) claims['cognito:groups'] = grupos;
    let body = cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
    if (base64 && body !== undefined) body = Buffer.from(body).toString('base64');
    const [camino, consulta] = ruta.split('?');
    const evento = {
      rawPath: camino,
      queryStringParameters: consulta ? Object.fromEntries(new URLSearchParams(consulta)) : undefined,
      requestContext: { http: { method: metodo }, authorizer: claims ? { jwt: { claims } } : undefined },
      body,
      isBase64Encoded: Boolean(base64),
    };
    const r = await responder(evento, deps);
    const html = r.headers && String(r.headers['content-type']).startsWith('text/html');
    return {
      estado: r.statusCode,
      cabeceras: r.headers || {},
      datos: r.body && !html ? JSON.parse(r.body) : undefined,
      html: html ? r.body : undefined,
    };
  }

  return { almacen, borrados, roles, pedir, deps };
}
