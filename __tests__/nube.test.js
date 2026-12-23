import { crearNube, hayNube } from '../src/nube';

const config = { api: 'https://api.ejemplo', region: 'us-east-1', cliente: 'c1' };

function respuesta(status, cuerpo) {
  return { status, ok: status >= 200 && status < 300, json: async () => cuerpo };
}

function montar(respuestas, inicial = null) {
  const llamadas = [];
  let sesion = inicial;
  let reloj = 1000000;
  const nube = crearNube({
    config,
    pedir: async (url, o) => {
      llamadas.push({ url, ...o, body: o.body ? JSON.parse(o.body) : undefined });
      const r = respuestas.shift();
      if (r instanceof Error) throw r;
      return r;
    },
    leerSesion: async () => sesion,
    guardarSesion: async (s) => (sesion = s),
    ahora: () => reloj,
  });
  return { nube, llamadas, sesion: () => sesion, avanzar: (ms) => (reloj += ms) };
}

const tokens = { AuthenticationResult: { IdToken: 'id1', AccessToken: 'a1', RefreshToken: 'r1', ExpiresIn: 3600 } };

test('hayNube necesita los tres datos', () => {
  expect(hayNube(config)).toBe(true);
  expect(hayNube({ ...config, api: '' })).toBe(false);
});

test('entrar guarda la sesion y la API lleva el token', async () => {
  const m = montar([respuesta(200, tokens), respuesta(200, [{ id: 'p1' }])]);
  await m.nube.entrar(' ana ', 'clave123');
  expect(m.llamadas[0].headers['X-Amz-Target']).toBe('AWSCognitoIdentityProviderService.InitiateAuth');
  expect(m.llamadas[0].body).toEqual({
    ClientId: 'c1',
    AuthFlow: 'USER_PASSWORD_AUTH',
    AuthParameters: { USERNAME: 'ana', PASSWORD: 'clave123' },
  });
  expect(m.sesion()).toEqual({ token: 'id1', acceso: 'a1', refresco: 'r1', caduca: 1000000 + 3600000 });
  expect(await m.nube.api('GET', '/parcelas')).toEqual([{ id: 'p1' }]);
  expect(m.llamadas[1].url).toBe('https://api.ejemplo/parcelas');
  expect(m.llamadas[1].headers.Authorization).toBe('id1');
});

test('traduce los errores de Cognito', async () => {
  const m = montar([
    respuesta(400, { __type: 'NotAuthorizedException' }),
    respuesta(400, { __type: 'UsernameExistsException' }),
  ]);
  await expect(m.nube.entrar('ana', 'mal')).rejects.toThrow('Usuario o contraseña incorrectos');
  await expect(m.nube.registrar('ana', 'clave123', 'Ana')).rejects.toThrow('Ese usuario ya existe');
});

test('registrar crea la cuenta y entra', async () => {
  const m = montar([respuesta(200, {}), respuesta(200, tokens)]);
  await m.nube.registrar('ana', 'clave123', ' Ana ');
  expect(m.llamadas[0].body.UserAttributes).toEqual([{ Name: 'name', Value: 'Ana' }]);
  expect(m.sesion().token).toBe('id1');
});

test('renueva el token si esta a punto de caducar', async () => {
  const m = montar(
    [respuesta(200, { AuthenticationResult: { IdToken: 'id2', ExpiresIn: 3600 } }), respuesta(200, {})],
    { token: 'id1', refresco: 'r1', caduca: 1000000 + 30000 },
  );
  await m.nube.api('PUT', '/ajustes', { a: 1 });
  expect(m.llamadas[0].body.AuthFlow).toBe('REFRESH_TOKEN_AUTH');
  expect(m.llamadas[1].headers.Authorization).toBe('id2');
  expect(m.llamadas[1].body).toEqual({ a: 1 });
  expect(m.sesion().refresco).toBe('r1');
});

test('si la API dice 401 renueva y repite una vez', async () => {
  const m = montar(
    [respuesta(401, {}), respuesta(200, { AuthenticationResult: { IdToken: 'id2', ExpiresIn: 3600 } }), respuesta(204)],
    { token: 'id1', refresco: 'r1', caduca: 9e12 },
  );
  expect(await m.nube.api('DELETE', '/parcelas/p1')).toBe(null);
  expect(m.llamadas).toHaveLength(3);
});

test('si el refresco ya no vale cierra la sesion', async () => {
  const m = montar([respuesta(400, { __type: 'NotAuthorizedException' })], { token: 'id1', refresco: 'r1', caduca: 0 });
  await expect(m.nube.api('GET', '/yo')).rejects.toThrow('Tu sesión ha caducado, vuelve a entrar');
  expect(m.sesion()).toBe(null);
});

test('errores de la API y sin conexion', async () => {
  const m = montar([respuesta(400, { error: 'Falta nombre' }), new Error('red')], {
    token: 'id1',
    refresco: 'r1',
    caduca: 9e12,
  });
  await expect(m.nube.api('POST', '/parcelas', {})).rejects.toThrow('Falta nombre');
  await expect(m.nube.api('GET', '/yo')).rejects.toThrow('No hay conexión con el servidor');
});

test('sin sesion no llama a la API', async () => {
  const m = montar([]);
  await expect(m.nube.api('GET', '/yo')).rejects.toThrow('Tienes que iniciar sesión');
  expect(m.llamadas).toHaveLength(0);
});

test('salir borra la sesion aunque falle la red', async () => {
  const m = montar([new Error('red')], { token: 'id1', refresco: 'r1', caduca: 9e12 });
  await m.nube.salir();
  expect(m.sesion()).toBe(null);
  expect(m.llamadas[0].body).toEqual({ ClientId: 'c1', Token: 'r1' });
});

test('cambiar la contrasena usa el token de acceso y no manda el cliente', async () => {
  const m = montar([respuesta(400, { __type: 'NotAuthorizedException' }), respuesta(200, {})], {
    token: 'id1',
    acceso: 'a1',
    refresco: 'r1',
    caduca: 9e12,
  });
  await expect(m.nube.cambiarContrasena('mal', 'nueva12345')).rejects.toThrow('La contraseña actual no es correcta');
  await m.nube.cambiarContrasena('bien123456', 'nueva12345');
  expect(m.llamadas[1].headers['X-Amz-Target']).toBe('AWSCognitoIdentityProviderService.ChangePassword');
  expect(m.llamadas[1].body).toEqual({
    AccessToken: 'a1',
    PreviousPassword: 'bien123456',
    ProposedPassword: 'nueva12345',
  });
});

test('comprobar la contrasena', async () => {
  const m = montar([respuesta(400, { __type: 'NotAuthorizedException' })]);
  await expect(m.nube.comprobar('ana', 'mal')).rejects.toThrow('La contraseña actual no es correcta');
});

const RENOVADA = { AuthenticationResult: { IdToken: 'id2', AccessToken: 'a2', ExpiresIn: 3600 } };
const CADUCADA = { token: 'id1', refresco: 'r1', caduca: 0 };

test('si Cognito esta saturado al renovar no se cierra la sesion', async () => {
  const m = montar([respuesta(400, { __type: 'TooManyRequestsException' })], CADUCADA);
  await expect(m.nube.api('GET', '/yo')).rejects.toThrow('Demasiados intentos, prueba más tarde');
  expect(m.sesion()).toEqual(CADUCADA);
});

test('varias peticiones a la vez renuevan la sesion una sola vez', async () => {
  const m = montar([respuesta(200, RENOVADA), respuesta(200, {}), respuesta(200, {}), respuesta(200, {})], CADUCADA);
  await Promise.all(['/yo', '/config', '/usuarios'].map((r) => m.nube.api('GET', r)));
  expect(m.llamadas.filter((l) => l.url.includes('cognito'))).toHaveLength(1);
  expect(m.llamadas.slice(1).every((l) => l.headers.Authorization === 'id2')).toBe(true);
});

test('salir mientras se renueva la sesion no la vuelve a abrir', async () => {
  let soltar;
  let sesion = CADUCADA;
  const nube = crearNube({
    config,
    pedir: (url, o) =>
      o.body.includes('REFRESH_TOKEN_AUTH')
        ? new Promise((r) => (soltar = () => r(respuesta(200, RENOVADA))))
        : Promise.resolve(respuesta(200, {})),
    leerSesion: async () => sesion,
    guardarSesion: async (s) => (sesion = s),
    ahora: () => 1000000,
  });
  const peticion = nube.api('GET', '/yo').catch((e) => e);
  await new Promise((r) => setTimeout(r, 0));
  await nube.salir();
  soltar();
  expect((await peticion).estado).toBe(401);
  expect(sesion).toBe(null);
});

test('una peticion que no responde se corta y cuenta como sin conexion', async () => {
  jest.useFakeTimers();
  try {
    const nube = crearNube({
      config,
      pedir: (url, o) => new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('abort')))),
      leerSesion: async () => ({ token: 'id1', refresco: 'r1', caduca: 9e12 }),
      guardarSesion: async () => {},
    });
    const peticion = nube.api('GET', '/yo').catch((e) => e);
    await jest.advanceTimersByTimeAsync(31000);
    expect(await peticion).toMatchObject({ estado: 0, message: 'No hay conexión con el servidor' });
  } finally {
    jest.useRealTimers();
  }
});

test('al cambiar la contrasena se cierran las demas sesiones y esta sigue', async () => {
  const m = montar([respuesta(200, {}), respuesta(200, {}), respuesta(200, tokens)], {
    token: 'viejo',
    acceso: 'a0',
    refresco: 'r0',
    caduca: 9e12,
  });
  await m.nube.cambiarContrasena('bien123456', 'nueva12345', 'ana');
  expect(m.llamadas[1].headers['X-Amz-Target']).toBe('AWSCognitoIdentityProviderService.GlobalSignOut');
  expect(m.llamadas[1].body).toEqual({ AccessToken: 'a0' });
  expect(m.sesion().token).toBe('id1');
});

test('si no se pueden cerrar las demas sesiones la contrasena queda cambiada igual', async () => {
  const m = montar([respuesta(200, {}), new Error('red')], {
    token: 'id1',
    acceso: 'a1',
    refresco: 'r1',
    caduca: 9e12,
  });
  await m.nube.cambiarContrasena('bien123456', 'nueva12345', 'ana');
  expect(m.sesion().token).toBe('id1');
});

test('una pagina que no es de la API no cuenta como guardado', async () => {
  const pagina = {
    status: 200,
    ok: true,
    json: async () => {
      throw new SyntaxError('Unexpected token <');
    },
  };
  const m = montar([pagina], { token: 'id1', refresco: 'r1', caduca: 9e12 });
  await expect(m.nube.api('PUT', '/riegos/r1', { id: 'r1' })).rejects.toMatchObject({ estado: 0 });
  expect(m.sesion()).not.toBeNull();
});

test('una respuesta vacia de Cognito al cambiar la contrasena no es un error', async () => {
  const vacia = {
    status: 200,
    ok: true,
    json: async () => {
      throw new SyntaxError('Unexpected end of JSON input');
    },
  };
  const m = montar([vacia, vacia, respuesta(200, tokens)], {
    token: 'id1',
    acceso: 'a1',
    refresco: 'r1',
    caduca: 9e12,
  });
  await m.nube.cambiarContrasena('bien123456', 'nueva12345', 'ana');
  expect(m.sesion().token).toBe('id1');
});
