import { AppState, Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { vacio } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';
import { esperaDe } from '../src/reconectar';
import { fechaLocal } from '../src/util';
import AvisoConexion from '../src/componentes/AvisoConexion';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

let aviso;
let alCambiarEstado;
beforeEach(async () => {
  await AsyncStorage.clear();
  aviso = jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
    alCambiarEstado = fn;
    return { remove: () => {} };
  });
});
afterEach(() => {
  aviso.mockRestore();
  jest.useRealTimers();
});

function crearNube(datos = {}) {
  const servidor = { ...vacio, ...datos };
  const red = { caida: false, caducada: false, esperaDatos: null };
  return {
    servidor,
    red,
    llamadas: [],
    async api(metodo, ruta, cuerpo) {
      this.llamadas.push(metodo + ' ' + ruta);
      if (red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      if (red.caducada) throw new ErrorNube('Tienes que iniciar sesión', 401);
      if (ruta === '/yo/datos') {
        const foto = JSON.parse(JSON.stringify(servidor));
        if (red.esperaDatos) await red.esperaDatos;
        return foto;
      }
      const [, tipo, id] = ruta.split('/');
      if (tipo === 'ajustes') return (servidor.ajustes = cuerpo);
      if (metodo === 'PUT') servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
      if (metodo === 'DELETE') servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
      return cuerpo;
    },
  };
}

let d;
const salir = jest.fn();
function Espia() {
  d = useDatos();
  if (!d.cargado) return <Text>cargando</Text>;
  return (
    <>
      <AvisoConexion />
      <Text>parcelas: {d.datos.parcelas.map((p) => p.nombre).join(',')}</Text>
    </>
  );
}

function montar(nube) {
  return render(
    <CuentaContext.Provider value={{ nube, salir, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

async function yaUsada(datos) {
  await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify({ ...vacio, ...datos }));
  await AsyncStorage.setItem('huerto_al_dia_u1', '1');
}

const bancal = { id: 'p1', nombre: 'Bancal' };

test('la espera entre reintentos crece y tiene tope', () => {
  expect([1, 2, 3].map(esperaDe)).toEqual([10000, 20000, 40000]);
  expect(esperaDe(30)).toBe(300000);
});

test('enseña lo guardado sin esperar a la nube y luego lo pone al dia', async () => {
  await yaUsada({ parcelas: [bancal] });
  const nube = crearNube({ parcelas: [bancal, { id: 'p2', nombre: 'Mesa' }] });
  let soltar;
  nube.red.esperaDatos = new Promise((r) => (soltar = r));
  await montar(nube);
  expect(await screen.findByText('parcelas: Bancal')).toBeTruthy();
  await act(async () => soltar());
  expect(await screen.findByText('parcelas: Bancal,Mesa')).toBeTruthy();
});

test('la primera vez espera a la nube aunque haya datos de otra epoca', async () => {
  await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify({ ...vacio, parcelas: [bancal] }));
  const nube = crearNube({ parcelas: [{ id: 'p2', nombre: 'Mesa' }] });
  let soltar;
  nube.red.esperaDatos = new Promise((r) => (soltar = r));
  await montar(nube);
  expect(screen.getByText('cargando')).toBeTruthy();
  await act(async () => soltar());
  expect(await screen.findByText('parcelas: Mesa')).toBeTruthy();
  expect(await AsyncStorage.getItem('huerto_al_dia_u1')).toBe('1');
});

test('lo que se cambia mientras se descarga no desaparece', async () => {
  await yaUsada({ parcelas: [bancal] });
  const nube = crearNube({ parcelas: [bancal] });
  let soltar;
  nube.red.esperaDatos = new Promise((r) => (soltar = r));
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Maceta' }));
  await waitFor(() => expect(nube.servidor.parcelas).toHaveLength(2));
  await act(async () => soltar());
  expect(await screen.findByText('parcelas: Bancal,Maceta')).toBeTruthy();
});

test('el goteo automatico espera a tener los datos de la nube', async () => {
  const hoy = fechaLocal();
  const goteo = { ...bancal, goteoAuto: 'si', goteoDesde: hoy, goteoMinutos: 10 };
  await yaUsada({ parcelas: [goteo] });
  const nube = crearNube({ parcelas: [{ ...goteo, goteoAuto: 'no' }] });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  await waitFor(() => expect(d.datos.parcelas[0].goteoAuto).toBe('no'));
  await act(async () => {});
  expect(nube.servidor.riegos).toEqual([]);
  expect(d.datos.riegos).toEqual([]);
});

test('sin conexion avisa, dice cuanto falta y al volver lo sube solo', async () => {
  const nube = crearNube({ parcelas: [bancal] });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  expect(screen.queryByRole('status')).toBeNull();
  jest.useFakeTimers();
  nube.red.caida = true;
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Mesa' }));
  expect(screen.getByText(/^Sin conexión.*1 cambio por subir\.$/)).toBeTruthy();
  await act(async () => d.guardar('parcelas', { id: 'p3', nombre: 'Maceta' }));
  expect(screen.getByText(/2 cambios por subir\.$/)).toBeTruthy();
  nube.red.caida = false;
  await act(async () => jest.advanceTimersByTimeAsync(60000));
  expect(nube.servidor.parcelas).toHaveLength(3);
  expect(screen.queryByText(/Sin conexión/)).toBeNull();
});

test('si se abre sin conexion salen los datos guardados y se ponen al dia al volver a la app', async () => {
  await yaUsada({ parcelas: [bancal] });
  const nube = crearNube({ parcelas: [{ id: 'p2', nombre: 'Mesa' }] });
  nube.red.caida = true;
  await montar(nube);
  expect(await screen.findByText('parcelas: Bancal')).toBeTruthy();
  expect(await screen.findByText(/Sin conexión/)).toBeTruthy();
  nube.red.caida = false;
  await act(async () => alCambiarEstado('active'));
  expect(await screen.findByText('parcelas: Mesa')).toBeTruthy();
});

test('al volver a la app trae lo del otro dispositivo, pero no mas de una vez por minuto', async () => {
  const nube = crearNube({ parcelas: [bancal] });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  nube.servidor.parcelas = [bancal, { id: 'p2', nombre: 'Mesa' }];
  const antes = nube.llamadas.length;
  await act(async () => alCambiarEstado('active'));
  expect(nube.llamadas).toHaveLength(antes);
  const ahora = Date.now();
  const reloj = jest.spyOn(Date, 'now').mockImplementation(() => ahora + 61000);
  await act(async () => alCambiarEstado('background'));
  expect(nube.llamadas).toHaveLength(antes);
  await act(async () => alCambiarEstado('active'));
  expect(await screen.findByText('parcelas: Bancal,Mesa')).toBeTruthy();
  reloj.mockRestore();
});

test('con la sesion caducada lo dice y deja volver a entrar sin perder lo apuntado', async () => {
  const nube = crearNube({ parcelas: [bancal] });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  nube.red.caducada = true;
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Mesa' }));
  expect(await screen.findByText(/Tu sesión ha caducado.*1 cambio por subir/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Volver a entrar'));
  expect(salir).toHaveBeenCalled();
  expect(JSON.parse(await AsyncStorage.getItem('huerto_pendientes_u1'))).toHaveLength(1);
});

test('sin cuenta, si no queda sitio se avisa', async () => {
  const guardar = AsyncStorage.setItem.getMockImplementation();
  await montar(null);
  await screen.findByText(/parcelas/);
  AsyncStorage.setItem.mockImplementation(() => Promise.reject(new Error('lleno')));
  await act(async () => d.guardar('parcelas', bancal));
  expect(await screen.findByText(/No queda sitio en este dispositivo/)).toBeTruthy();
  AsyncStorage.setItem.mockImplementation(guardar);
  await act(async () => d.guardar('parcelas', { ...bancal, nombre: 'Otro' }));
  await waitFor(() => expect(screen.queryByText(/No queda sitio/)).toBeNull());
});

test.each([
  ['nada', null],
  ['otra cosa', { mensaje: 'hola' }],
  ['listas rotas', { ...vacio, riegos: {} }],
  ['elementos vacios', { ...vacio, parcelas: [null] }],
])('si el servidor contesta con %s no se borra lo guardado', async (_, raro) => {
  await yaUsada({ parcelas: [bancal] });
  const nube = crearNube();
  const api = nube.api;
  nube.api = async (m, ruta, c) => (ruta === '/yo/datos' ? raro : api.call(nube, m, ruta, c));
  await montar(nube);
  expect(await screen.findByText(/Sin conexión/)).toBeTruthy();
  expect(screen.getByText('parcelas: Bancal')).toBeTruthy();
  expect(JSON.parse(await AsyncStorage.getItem('huerto_datos_u1')).parcelas).toEqual([bancal]);
  expect(nube.llamadas).toEqual([]);
});

test('lo que se borro del todo en otro dispositivo no vuelve', async () => {
  await yaUsada({ parcelas: [bancal] });
  const nube = crearNube();
  await montar(nube);
  expect(await screen.findByText('parcelas:')).toBeTruthy();
  expect(nube.llamadas.filter((l) => l.startsWith('POST'))).toEqual([]);
  expect(nube.servidor.parcelas).toEqual([]);
});

test('si no cabe la marca de estar al dia no se dice que falta la conexion', async () => {
  const nube = crearNube({ parcelas: [bancal] });
  const guardar = AsyncStorage.setItem.getMockImplementation();
  AsyncStorage.setItem.mockImplementation(async (c, v) => {
    if (c === 'huerto_al_dia_u1') throw new Error('lleno');
    return guardar(c, v);
  });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  expect(screen.queryByText(/Sin conexión/)).toBeNull();
  AsyncStorage.setItem.mockImplementation(guardar);
});
