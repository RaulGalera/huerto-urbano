import { responder } from '../../backend/src/api';
import { crearAlmacenMemoria } from '../../backend/src/almacen-memoria';
import { ErrorNube } from '../../src/nube';

export function crearApiReal() {
  let siguiente = 0;
  const deps = {
    almacen: crearAlmacenMemoria(),
    cuentas: {},
    nuevoId: () => 'srv' + siguiente++,
    ahora: () => new Date().toISOString(),
    registrar: () => {},
    cognito: {},
  };

  async function pedir(sub, metodo, ruta, cuerpo) {
    const url = new URL('http://api' + ruta);
    const claims = { sub, 'cognito:username': sub, name: sub, iat: String(Math.floor(Date.now() / 1000)) };
    const r = await responder(
      {
        rawPath: url.pathname,
        queryStringParameters: Object.fromEntries(url.searchParams),
        requestContext: { http: { method: metodo }, authorizer: { jwt: { claims } } },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      },
      deps,
    );
    const datos = r.body ? JSON.parse(r.body) : null;
    if (r.statusCode >= 400) throw new ErrorNube(datos.error, r.statusCode);
    return datos;
  }

  return {
    pedir,
    nubeDe(sub) {
      const red = { caida: false };
      return {
        red,
        async api(metodo, ruta, cuerpo) {
          if (red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
          return pedir(sub, metodo, ruta, cuerpo);
        },
      };
    },
    async compartir(dueno, invitado) {
      await pedir(invitado, 'GET', '/yo');
      const { codigo } = await pedir(dueno, 'POST', '/compartir/invitacion');
      await pedir(invitado, 'POST', '/compartir/unirse', { codigo });
    },
  };
}
