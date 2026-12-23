export const NUBE = {
  api: process.env.EXPO_PUBLIC_API_URL || '',
  region: process.env.EXPO_PUBLIC_COGNITO_REGION || '',
  cliente: process.env.EXPO_PUBLIC_COGNITO_CLIENTE || '',
  dominio: process.env.EXPO_PUBLIC_COGNITO_DOMINIO || '',
};

const MARGEN = 60000;
const ESPERA = 30000;

const ERRORES = {
  NotAuthorizedException: 'Usuario o contraseña incorrectos',
  UserNotFoundException: 'Usuario o contraseña incorrectos',
  UsernameExistsException: 'Ese usuario ya existe',
  InvalidPasswordException: 'La contraseña debe tener al menos 10 caracteres y un número',
  InvalidParameterException: 'Revisa los datos del formulario',
  TooManyRequestsException: 'Demasiados intentos, prueba más tarde',
  LimitExceededException: 'Demasiados intentos, prueba más tarde',
};

export class ErrorNube extends Error {
  constructor(mensaje, estado, tipo) {
    super(mensaje);
    this.estado = estado;
    this.tipo = tipo;
  }
}

export function hayNube(config = NUBE) {
  return Boolean(config.api && config.region && config.cliente);
}

async function llamar(pedir, url, opciones) {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), ESPERA);
  try {
    const r = await pedir(url, { ...opciones, signal: corte.signal });
    const datos = r.status === 204 ? null : await r.json().catch(() => undefined);
    if (corte.signal.aborted) throw new Error('tiempo agotado');
    return { r, datos };
  } catch {
    throw new ErrorNube('No hay conexión con el servidor', 0);
  } finally {
    clearTimeout(reloj);
  }
}

const CON_TOKEN = ['ChangePassword', 'GlobalSignOut'];
const SESION_MUERTA = ['NotAuthorizedException', 'UserNotFoundException', 'InvalidParameterException'];

async function cognito(accion, cuerpo, { config, pedir }, errores = {}) {
  const { r, datos } = await llamar(pedir, 'https://cognito-idp.' + config.region + '.amazonaws.com/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': 'AWSCognitoIdentityProviderService.' + accion,
    },
    body: JSON.stringify(CON_TOKEN.includes(accion) ? cuerpo : { ClientId: config.cliente, ...cuerpo }),
  });
  if (!r.ok) {
    const tipo = ((datos && datos.__type) || '').split('#').pop();
    throw new ErrorNube(errores[tipo] || ERRORES[tipo] || 'No se ha podido conectar con tu cuenta', r.status, tipo);
  }
  return datos || {};
}

function sesionDe(resultado, ahora, refresco) {
  return {
    token: resultado.IdToken,
    acceso: resultado.AccessToken,
    refresco: resultado.RefreshToken || refresco,
    caduca: ahora + resultado.ExpiresIn * 1000,
  };
}

export function crearNube({
  config = NUBE,
  pedir = (u, o) => fetch(u, o),
  leerSesion,
  guardarSesion,
  ahora = () => Date.now(),
}) {
  const deps = { config, pedir };
  let turno = 0;
  let enCurso = null;

  async function poner(sesion) {
    turno++;
    enCurso = null;
    await guardarSesion(sesion);
    return sesion;
  }

  async function entrar(usuario, contrasena) {
    const d = await cognito(
      'InitiateAuth',
      { AuthFlow: 'USER_PASSWORD_AUTH', AuthParameters: { USERNAME: usuario.trim(), PASSWORD: contrasena } },
      deps,
    );
    return poner(sesionDe(d.AuthenticationResult, ahora()));
  }

  async function entrarConTokens(resultado) {
    if (!resultado || !resultado.IdToken || !resultado.RefreshToken)
      throw new ErrorNube('No se ha podido entrar con Google', 0);
    return poner(sesionDe(resultado, ahora()));
  }

  async function registrar(usuario, contrasena, nombre) {
    await cognito(
      'SignUp',
      { Username: usuario.trim(), Password: contrasena, UserAttributes: [{ Name: 'name', Value: nombre.trim() }] },
      deps,
    );
    return entrar(usuario, contrasena);
  }

  function refrescar(sesion) {
    if (!enCurso) {
      const este = renovar(sesion, turno).finally(() => {
        if (enCurso === este) enCurso = null;
      });
      enCurso = este;
    }
    return enCurso;
  }

  async function renovar(sesion, mio) {
    try {
      const d = await cognito(
        'InitiateAuth',
        { AuthFlow: 'REFRESH_TOKEN_AUTH', AuthParameters: { REFRESH_TOKEN: sesion.refresco } },
        deps,
      );
      if (mio !== turno) throw new ErrorNube('Tienes que iniciar sesión', 401);
      const nueva = sesionDe(d.AuthenticationResult, ahora(), sesion.refresco);
      await guardarSesion(nueva);
      return nueva;
    } catch (e) {
      if (SESION_MUERTA.includes(e.tipo)) {
        if (mio === turno) await guardarSesion(null);
        throw new ErrorNube('Tu sesión ha caducado, vuelve a entrar', 401);
      }
      throw e;
    }
  }

  async function comprobar(usuario, contrasena) {
    await cognito(
      'InitiateAuth',
      { AuthFlow: 'USER_PASSWORD_AUTH', AuthParameters: { USERNAME: usuario, PASSWORD: contrasena } },
      deps,
      { NotAuthorizedException: 'La contraseña actual no es correcta' },
    );
  }

  async function cambiarContrasena(actual, nueva, usuario) {
    let sesion = await leerSesion();
    if (!sesion) throw new ErrorNube('Tienes que iniciar sesión', 401);
    if (sesion.caduca - MARGEN < ahora()) sesion = await refrescar(sesion);
    await cognito(
      'ChangePassword',
      { AccessToken: sesion.acceso, PreviousPassword: actual, ProposedPassword: nueva },
      deps,
      {
        NotAuthorizedException: 'La contraseña actual no es correcta',
        InvalidPasswordException: 'La contraseña nueva debe tener al menos 10 caracteres y un número',
      },
    );
    if (usuario) await cerrarLasDemas(sesion.acceso, usuario, nueva);
  }

  async function cerrarLasDemas(acceso, usuario, contrasena) {
    try {
      await cognito('GlobalSignOut', { AccessToken: acceso }, deps);
      await entrar(usuario, contrasena);
    } catch {
      return;
    }
  }

  async function salir() {
    const sesion = await leerSesion();
    await poner(null);
    if (!sesion) return;
    try {
      await cognito('RevokeToken', { Token: sesion.refresco }, deps);
    } catch {
      return;
    }
  }

  async function peticion(metodo, ruta, cuerpo, sesion) {
    const opciones = { method: metodo, headers: { Authorization: sesion.token } };
    if (cuerpo !== undefined) {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await llamar(pedir, config.api + ruta, opciones);
    if (respuesta.r.ok && respuesta.datos === undefined) throw new ErrorNube('No hay conexión con el servidor', 0);
    return respuesta;
  }

  async function api(metodo, ruta, cuerpo) {
    let sesion = await leerSesion();
    if (!sesion) throw new ErrorNube('Tienes que iniciar sesión', 401);
    if (sesion.caduca - MARGEN < ahora()) sesion = await refrescar(sesion);
    let { r, datos } = await peticion(metodo, ruta, cuerpo, sesion);
    if (r.status === 401) {
      const actual = await leerSesion();
      if (!actual) throw new ErrorNube('Tienes que iniciar sesión', 401);
      sesion = actual.token !== sesion.token ? actual : await refrescar(sesion);
      ({ r, datos } = await peticion(metodo, ruta, cuerpo, sesion));
    }
    if (!r.ok) throw new ErrorNube((datos && datos.error) || 'Error del servidor', r.status);
    return datos;
  }

  async function haySesion() {
    return Boolean(await leerSesion());
  }

  return { entrar, entrarConTokens, registrar, salir, api, comprobar, cambiarContrasena, haySesion };
}
