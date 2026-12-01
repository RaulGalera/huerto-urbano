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
    return { estado: r.statusCode, datos: r.body ? JSON.parse(r.body) : undefined };
  }

  return { almacen, borrados, roles, pedir };
}
