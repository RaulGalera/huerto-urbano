import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaNubeProvider } from '../src/cuentaNube';
import { useCuenta } from '../src/cuenta';
import Login from '../src/pantallas/Login';
import Condiciones from '../src/pantallas/Condiciones';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-web-browser', () => ({ maybeCompleteAuthSession: jest.fn() }));
jest.mock('expo-auth-session', () => ({
  AuthRequest: jest.fn(),
  exchangeCodeAsync: jest.fn(),
  makeRedirectUri: jest.fn(),
  ResponseType: { Code: 'code' },
}));

const google = require('../src/google');
const config = {
  api: 'https://api',
  region: 'us-east-1',
  cliente: 'cli',
  dominio: 'huerto-1.auth.us-east-1.amazoncognito.com',
};

beforeEach(() => AsyncStorage.clear());

test('Google solo aparece si hay nube y dominio', () => {
  expect(google.hayGoogle(config)).toBe(true);
  expect(google.hayGoogle({ ...config, dominio: '' })).toBe(false);
  expect(google.hayGoogle({ ...config, api: '' })).toBe(false);
  expect(google.rutasGoogle('d.com').tokenEndpoint).toBe('https://d.com/oauth2/token');
});

function authFalsa(tipo = 'success') {
  const pedidas = {};
  class Peticion {
    constructor(o) {
      pedidas.peticion = o;
      this.codeVerifier = 'verif';
    }
    async promptAsync(rutas) {
      pedidas.rutas = rutas;
      return { type: tipo, params: { code: 'codigo1' } };
    }
  }
  return {
    pedidas,
    AuthRequest: Peticion,
    makeRedirectUri: () => 'huertourbano://auth',
    exchangeCodeAsync: async (o) => {
      pedidas.cambio = o;
      return { idToken: 'id', accessToken: 'acc', refreshToken: 'ref', expiresIn: 3600 };
    },
  };
}

test('pide el codigo a Google con PKCE y lo cambia por tokens', async () => {
  const auth = authFalsa();
  const r = await google.pedirTokensGoogle(config, auth);
  expect(r).toEqual({ IdToken: 'id', AccessToken: 'acc', RefreshToken: 'ref', ExpiresIn: 3600 });
  expect(auth.pedidas.peticion.extraParams).toEqual({ identity_provider: 'Google' });
  expect(auth.pedidas.peticion.usePKCE).toBe(true);
  expect(auth.pedidas.rutas.authorizationEndpoint).toBe('https://' + config.dominio + '/oauth2/authorize');
  expect(auth.pedidas.cambio).toMatchObject({ code: 'codigo1', extraParams: { code_verifier: 'verif' } });
});

test('si el usuario cancela no entra', async () => {
  expect(await google.pedirTokensGoogle(config, authFalsa('cancel'))).toBe(null);
});

function nubeGoogle() {
  let sesion = false;
  let perfil = { id: 'g1', usuario: 'google_1', nombre: 'Eva', rol: 'usuario', proveedor: 'google' };
  const llamadas = [];
  return {
    llamadas,
    async haySesion() {
      return sesion;
    },
    async entrarConTokens(t) {
      if (t.IdToken !== 'id') throw new Error('mal');
      sesion = true;
    },
    async salir() {
      sesion = false;
    },
    async comprobar() {
      throw new Error('No debe pedir contraseña');
    },
    async api(metodo, ruta, cuerpo) {
      llamadas.push([metodo, ruta]);
      if (ruta === '/yo' && metodo === 'GET') return perfil;
      if (ruta === '/yo' && metodo === 'PATCH') return (perfil = { ...perfil, ...cuerpo });
      if (ruta === '/yo' && metodo === 'DELETE') return null;
      return {};
    },
  };
}

let cuenta;
function Prueba() {
  cuenta = useCuenta();
  const { cargado, usuario } = cuenta;
  if (!cargado) return null;
  if (!usuario) return <Login conGoogle />;
  if (usuario.proveedor === 'google' && !usuario.legal) return <Condiciones />;
  return <Text>Dentro {usuario.nombre}</Text>;
}

test('entra con Google, acepta las condiciones y borra la cuenta sin contraseña', async () => {
  const nube = nubeGoogle();
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  const boton = await screen.findByText('Continuar con Google');
  const error = await cuenta.entrarConGoogle(async () => ({ IdToken: 'id', RefreshToken: 'ref', ExpiresIn: 3600 }));
  expect(error).toBe(null);
  expect(boton).toBeTruthy();
  expect(await screen.findByText('Antes de empezar')).toBeTruthy();
  await fireEvent.press(screen.getByText('Aceptar y entrar'));
  expect(await screen.findByText('Tienes que tener 14 años o más para registrarte')).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Tengo 14 años o más' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /He leído y acepto/ }));
  await fireEvent.press(screen.getByText('Aceptar y entrar'));
  expect(await screen.findByText('Dentro Eva')).toBeTruthy();
  expect(await cuenta.borrarMiCuenta('')).toBe(null);
  expect(nube.llamadas).toContainEqual(['DELETE', '/yo']);
});

test('si falla Google se ve un error', async () => {
  const nube = nubeGoogle();
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  await screen.findByText('Continuar con Google');
  const error = await cuenta.entrarConGoogle(async () => {
    throw new Error('red');
  });
  expect(error).toBe('No se ha podido entrar con Google');
});
