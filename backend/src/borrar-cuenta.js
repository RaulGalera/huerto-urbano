import { huellasDe, paginaBorrar } from './pagina-borrar.js';
import { SEGURIDAD } from './respuesta.js';

export function respuestaBorrar(cognito) {
  const html = paginaBorrar(cognito);
  const huellas = huellasDe(html);
  return {
    statusCode: 200,
    headers: {
      ...SEGURIDAD,
      'content-type': 'text/html; charset=utf-8',
      'x-frame-options': 'DENY',
      'content-security-policy':
        "default-src 'none'; style-src " +
        huellas.estilo +
        '; script-src ' +
        huellas.codigo +
        "; connect-src 'self' https://cognito-idp." +
        cognito.region +
        ".amazonaws.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
    body: html,
  };
}
