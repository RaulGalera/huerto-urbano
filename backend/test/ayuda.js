import { crearAlmacenMemoria } from '../src/almacen-memoria.js';
import { responder } from '../src/api.js';

export function crearEntorno() {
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
  };

  async function pedir(metodo, ruta, cuerpo, { sub = 'ana', usuario = 'ana', grupos } = {}) {
    const claims = sub ? { sub, 'cognito:username': usuario } : null;
    if (claims && grupos) claims['cognito:groups'] = grupos;
    const evento = {
      rawPath: ruta,
      requestContext: { http: { method: metodo }, authorizer: claims ? { jwt: { claims } } : undefined },
      body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    };
    const r = await responder(evento, deps);
    const html = r.headers && String(r.headers['content-type']).startsWith('text/html');
    return { estado: r.statusCode, datos: r.body && !html ? JSON.parse(r.body) : undefined, html: html ? r.body : undefined };
  }

  return { almacen, borrados, roles, pedir };
}
