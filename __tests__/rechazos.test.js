import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { crearCola } from '../src/cola';
import { DatosProvider, useDatos } from '../src/datos';
import { conRechazados, sinResueltos } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';
import AvisoRechazos from '../src/componentes/AvisoRechazos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

function crearNube(servidor) {
  return {
    malos: new Set(),
    async api(metodo, ruta, cuerpo) {
      if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
      const [, tipo, id] = ruta.split('/');
      if (this.malos.has(id)) throw new ErrorNube('Nombre no puede llevar código', 400);
      if (metodo === 'PUT' && tipo === 'ajustes') return (servidor.ajustes = cuerpo);
      if (metodo === 'PUT') servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
      return cuerpo;
    },
  };
}

test('la cola aparta lo que la nube rechaza y sigue con lo demas', async () => {
  let guardado = [];
  const apartados = [];
  const nube = crearNube({ parcelas: [] });
  nube.malos.add('p1');
  const cola = crearCola({
    nube,
    leer: async () => guardado,
    guardar: async (l) => (guardado = l),
    rechazar: async (op, e) => apartados.push({ ...op, motivo: e.message }),
  });
  await cola.enviar({ metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'A' } });
  await cola.enviar({ metodo: 'PUT', ruta: '/parcelas/p2', cuerpo: { id: 'p2', nombre: 'B' } });
  expect(guardado).toEqual([]);
  expect(apartados).toEqual([
    { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'A' }, motivo: 'Nombre no puede llevar código' },
  ]);
});

test('conRechazados mantiene la version local de lo rechazado', () => {
  const datos = { parcelas: [{ id: 'p1', nombre: 'Nube' }], siembras: [] };
  const r = conRechazados(datos, [
    { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'Local' } },
    { metodo: 'PUT', ruta: '/siembras/s1', cuerpo: { id: 's1', cultivo: 'Tomate' } },
    { metodo: 'DELETE', ruta: '/parcelas/p1' },
    { metodo: 'PUT', ruta: '/ajustes', cuerpo: {} },
  ]);
  expect(r.parcelas).toEqual([{ id: 'p1', nombre: 'Local' }]);
  expect(r.siembras).toEqual([{ id: 's1', cultivo: 'Tomate' }]);
});

let acciones;
function Datos() {
  const { datos, guardar, cargado } = useDatos();
  acciones = { guardar };
  if (!cargado) return null;
  return (
    <>
      <AvisoRechazos />
      <Text>{datos.parcelas.length} parcelas</Text>
    </>
  );
}

function montar(nube) {
  return render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Datos />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

test('lo rechazado se avisa, no se pierde al recargar y se puede descartar', async () => {
  const nube = crearNube({
    temporadas: [],
    parcelas: [{ id: 'p0', nombre: 'Bancal' }],
    siembras: [],
    riegos: [],
    cosechas: [],
    ajustes: {},
  });
  nube.malos.add('p1');
  await montar(nube);
  expect(await screen.findByText('1 parcelas')).toBeTruthy();
  await act(async () => acciones.guardar('parcelas', { id: 'p1', nombre: 'Mala' }));
  expect(
    await screen.findByText(/1 cambio no se ha podido guardar en la nube: Nombre no puede llevar código/),
  ).toBeTruthy();
  expect(screen.getByText('2 parcelas')).toBeTruthy();

  await screen.unmount();
  await montar(nube);
  expect(await screen.findByText(/1 cambio no se ha podido guardar/)).toBeTruthy();
  await waitFor(() => expect(screen.getByText('2 parcelas')).toBeTruthy());

  await act(async () => {
    await fireEvent.press(screen.getByText('Descartar'));
  });
  await waitFor(() => expect(screen.getByText('1 parcelas')).toBeTruthy());
  expect(screen.queryByText(/no se ha podido guardar/)).toBeNull();
});

test('reintentar vuelve a mandar lo rechazado', async () => {
  const servidor = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], ajustes: {} };
  const nube = crearNube(servidor);
  nube.malos.add('p1');
  await montar(nube);
  await screen.findByText('0 parcelas');
  await act(async () => acciones.guardar('parcelas', { id: 'p1', nombre: 'Buena' }));
  await screen.findByText(/no se ha podido guardar/);
  nube.malos.clear();
  await act(async () => {
    await fireEvent.press(screen.getByText('Reintentar'));
  });
  await waitFor(() => expect(servidor.parcelas).toEqual([{ id: 'p1', nombre: 'Buena' }]));
  expect(screen.queryByText(/no se ha podido guardar/)).toBeNull();
});

test('si se corrige lo rechazado, la version vieja no vuelve al sincronizar', async () => {
  const servidor = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], ajustes: {} };
  const nube = crearNube(servidor);
  nube.malos.add('p1');
  await montar(nube);
  await screen.findByText('0 parcelas');
  await act(async () => acciones.guardar('parcelas', { id: 'p1', nombre: 'Mala' }));
  await screen.findByText(/no se ha podido guardar/);
  nube.malos.clear();
  await act(async () => acciones.guardar('parcelas', { id: 'p1', nombre: 'Corregida' }));
  await waitFor(() => expect(screen.queryByText(/no se ha podido guardar/)).toBeNull());
  await screen.unmount();
  await montar(nube);
  await screen.findByText('1 parcelas');
  await waitFor(async () =>
    expect(JSON.parse(await AsyncStorage.getItem('huerto_datos_u1')).parcelas).toEqual([
      { id: 'p1', nombre: 'Corregida' },
    ]),
  );
});

test('sinResueltos quita lo del mismo elemento y lo que colgaba de lo borrado', () => {
  const parcela = { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1' } };
  const riego = { metodo: 'PUT', ruta: '/riegos/r1', cuerpo: { id: 'r1', parcelaId: 'p1' } };
  const otra = { metodo: 'PUT', ruta: '/parcelas/p2?huerto=h', cuerpo: { id: 'p2' } };
  const foto = { metodo: 'PUT', ruta: '/fotos/f1', foto: 'f1' };
  const todos = [parcela, riego, otra, foto];
  expect(sinResueltos(todos, parcela)).toEqual([riego, otra, foto]);
  expect(sinResueltos(todos, { metodo: 'DELETE', ruta: '/parcelas/p1' })).toEqual([otra, foto]);
  expect(sinResueltos(todos, { metodo: 'PUT', ruta: '/ajustes' })).toEqual(todos);
  expect(sinResueltos(todos, { metodo: 'POST', ruta: '/importar' })).toEqual([]);
});
