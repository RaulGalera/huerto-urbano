import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaNubeProvider, mezclarConfig, validarRegistro } from '../src/cuentaNube';
import { useCuenta } from '../src/cuenta';
import { crearCola, DatosProvider, useDatos } from '../src/datos';
import { ErrorNube } from '../src/nube';
import Login from '../src/pantallas/Login';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function crearNubeFalsa({ remotos = {}, sinRed = false } = {}) {
  const llamadas = [];
  let sesion = false;
  let perfil = { id: 'sub1', usuario: 'ana', nombre: 'ana', rol: 'usuario' };
  const servidor = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], ajustes: {}, ...remotos };
  return {
    llamadas,
    servidor,
    red: { caida: sinRed },
    async haySesion() {
      return sesion;
    },
    async entrar(u, c) {
      if (c !== 'clave12345') throw new ErrorNube('Usuario o contraseña incorrectos', 400);
      sesion = true;
    },
    async registrar() {
      sesion = true;
    },
    async salir() {
      sesion = false;
    },
    async comprobar() {},
    async cambiarContrasena() {},
    async api(metodo, ruta, cuerpo) {
      llamadas.push([metodo, ruta, cuerpo]);
      if (this.red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      if (ruta === '/yo' && metodo === 'GET') return perfil;
      if (ruta === '/yo' && metodo === 'PATCH') return (perfil = { ...perfil, ...cuerpo });
      if (ruta === '/config') return { precioAgua: 3 };
      if (ruta === '/yo/datos') return { perfil, ...servidor };
      if (ruta === '/importar') {
        Object.assign(servidor, cuerpo);
        return { importados: 1 };
      }
      const [, tipo, id] = ruta.split('/');
      if (metodo === 'PUT' && tipo === 'ajustes') return (servidor.ajustes = cuerpo);
      if (metodo === 'PUT') {
        servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
        return cuerpo;
      }
      if (metodo === 'DELETE') {
        servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
        return null;
      }
      return null;
    },
  };
}

beforeEach(() => AsyncStorage.clear());

test('validarRegistro pide 10 caracteres y un numero', () => {
  const ok = { edad: true, privacidad: true };
  expect(validarRegistro('Ana', 'ana', 'corta1', ok)).toBe(
    'La contraseña debe tener al menos 10 caracteres y un número',
  );
  expect(validarRegistro('Ana', 'ana', 'sinnumeros', ok)).toBe(
    'La contraseña debe tener al menos 10 caracteres y un número',
  );
  expect(validarRegistro('Ana', 'ana', 'clave12345', { edad: true })).toBe(
    'Tienes que aceptar la política de privacidad y las condiciones de uso',
  );
  expect(validarRegistro('Ana', 'ana', 'clave12345', ok)).toBe(null);
});

test('mezclarConfig completa con los valores por defecto', () => {
  const c = mezclarConfig({ precioAgua: 3 });
  expect(c.precioAgua).toBe(3);
  expect(c.precios.tomate).toBeGreaterThan(0);
});

test('la cola guarda lo que no se pudo enviar y lo manda despues', async () => {
  let guardado = [];
  const nube = crearNubeFalsa({ sinRed: true });
  const cola = crearCola({ nube, leer: async () => guardado, guardar: async (l) => (guardado = l) });
  await cola.enviar({ metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'A' } });
  expect(guardado).toHaveLength(1);
  nube.red.caida = false;
  expect(await cola.vaciar()).toBe(true);
  expect(guardado).toHaveLength(0);
  expect(nube.servidor.parcelas).toEqual([{ id: 'p1', nombre: 'A' }]);
});

function Prueba() {
  const { cargado, usuario } = useCuenta();
  if (!cargado) return null;
  if (!usuario) return <Login />;
  return (
    <DatosProvider usuarioId={usuario.id}>
      <Datos />
    </DatosProvider>
  );
}

let acciones;
function Datos() {
  const { datos, guardar, borrar, guardarAjustes, cargado } = useDatos();
  const { usuario } = useCuenta();
  acciones = { guardar, borrar, guardarAjustes };
  if (!cargado) return null;
  return (
    <Text>
      {usuario.nombre} tiene {datos.parcelas.length} parcelas
    </Text>
  );
}

async function entrar(nube) {
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'ana');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'clave12345');
  await fireEvent.press(screen.getByText('Entrar'));
}

test('con contrasena mala no entra y muestra el error', async () => {
  const nube = crearNubeFalsa();
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'ana');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'mala');
  await fireEvent.press(screen.getByText('Entrar'));
  expect(await screen.findByText('Usuario o contraseña incorrectos')).toBeTruthy();
});

test('al entrar carga los datos de la nube y guarda los cambios alli', async () => {
  const nube = crearNubeFalsa({ remotos: { parcelas: [{ id: 'p1', nombre: 'Bancal' }] } });
  await entrar(nube);
  expect(await screen.findByText('ana tiene 1 parcelas')).toBeTruthy();
  await act(async () => acciones.guardar('parcelas', { nombre: 'Mesa' }));
  expect(await screen.findByText('ana tiene 2 parcelas')).toBeTruthy();
  await waitFor(() => expect(nube.servidor.parcelas).toHaveLength(2));
  await act(async () => acciones.borrar('parcelas', 'p1'));
  await waitFor(() => expect(nube.servidor.parcelas.map((p) => p.nombre)).toEqual(['Mesa']));
  await act(async () => acciones.guardarAjustes({ ciudad: { nombre: 'Sevilla' } }));
  await waitFor(() => expect(nube.servidor.ajustes).toEqual({ ciudad: { nombre: 'Sevilla' } }));
});

test('si la nube esta vacia sube los datos de la cuenta local con el mismo usuario', async () => {
  await AsyncStorage.setItem('huerto_usuarios', JSON.stringify([{ id: 'loc1', usuario: 'Ana' }]));
  await AsyncStorage.setItem(
    'huerto_datos_loc1',
    JSON.stringify({
      parcelas: [
        { id: 'p9', nombre: 'Antigua' },
        { id: 'p8', nombre: 'Otra' },
      ],
      ajustes: { ciudad: { nombre: 'Madrid' } },
    }),
  );
  const nube = crearNubeFalsa();
  await entrar(nube);
  expect(await screen.findByText('ana tiene 2 parcelas')).toBeTruthy();
  expect(nube.llamadas.find((l) => l[1] === '/importar')[2].parcelas).toHaveLength(2);
  expect(nube.servidor.ajustes).toEqual({ ciudad: { nombre: 'Madrid' } });
});

test('si falla la red al aceptar las condiciones no las da por aceptadas', async () => {
  let cuenta;
  function Captura() {
    cuenta = useCuenta();
    return null;
  }
  const nube = crearNubeFalsa();
  await nube.entrar('ana', 'clave12345');
  await render(
    <CuentaNubeProvider nube={nube}>
      <Captura />
    </CuentaNubeProvider>,
  );
  await waitFor(() => expect(cuenta.usuario).toBeTruthy());
  nube.red.caida = true;
  let fallo;
  await act(async () => {
    fallo = await cuenta.aceptarCondiciones({ edad: true, privacidad: true });
  });
  expect(fallo).toBe('No hay conexión con el servidor');
  expect(cuenta.usuario.legal).toBeUndefined();
  nube.red.caida = false;
  await act(async () => {
    fallo = await cuenta.aceptarCondiciones({ edad: true, privacidad: true });
  });
  expect(fallo).toBe(null);
  expect(cuenta.usuario.legal.version).toBeTruthy();
});
