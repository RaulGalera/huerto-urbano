import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import Admin from '../src/pantallas/Admin';
import { CuentaContext } from '../src/contextoCuenta';
import { DatosProvider } from '../src/datos';
import { vacio } from '../src/modelo';
import { configInicial } from '../src/precios';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

let alerta;

beforeEach(async () => {
  await AsyncStorage.clear();
  alerta = jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => botones[1].onPress());
});

afterEach(() => alerta.mockRestore());

const DATOS = {
  ...vacio,
  parcelas: [{ id: 'p1', nombre: 'Bancal' }],
  temporadas: [{ id: 't1', nombre: 'Verano', inicio: '2026-06-01', fin: '2026-09-30' }],
  siembras: [{ id: 's1', cultivo: 'tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-06-02' }],
  riegos: [{ id: 'r1', parcelaId: 'p1', fecha: '2026-06-03', litros: 12 }],
  cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2026-08-01', kilos: 2.5 }],
};

async function config() {
  return JSON.parse(await AsyncStorage.getItem('huerto_config'));
}

test('ensena las cuentas de toda la app', async () => {
  await montar(<Admin />, DATOS);
  expect(await screen.findByText(/Kilos cosechados entre todos: 2,5/)).toBeTruthy();
  expect(screen.getByText(/Agua usada entre todos: 12/)).toBeTruthy();
  expect(screen.getByText(/Usuarios registrados: 1/)).toBeTruthy();
});

test('guarda precios validos y rechaza los que no lo son', async () => {
  await montar(<Admin />, DATOS);
  const agua = await screen.findByLabelText('Precio del agua (EUR por m3)');
  await fireEvent.changeText(agua, 'caro');
  await fireEvent.press(screen.getByText('Guardar precios'));
  expect(await screen.findByText('Precio del agua no válido')).toBeTruthy();
  await fireEvent.changeText(agua, '2,75');
  await fireEvent.changeText(screen.getByLabelText('Impuestos sobre el beneficio (%)'), '120');
  await fireEvent.press(screen.getByText('Guardar precios'));
  expect(await screen.findByText('Impuestos tiene que estar entre 0 y 100')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Impuestos sobre el beneficio (%)'), '21');
  await fireEvent.press(screen.getByText('Guardar precios'));
  expect(await screen.findByText('Precios guardados')).toBeTruthy();
  await waitFor(async () => expect(await config()).toMatchObject({ precioAgua: 2.75, impuestos: 21 }));
});

test('anade un cultivo, no deja meter codigo y restaura los precios', async () => {
  await montar(<Admin />, DATOS);
  await fireEvent.changeText(await screen.findByLabelText('Nuevo cultivo'), '<b>x</b>');
  await fireEvent.changeText(screen.getByLabelText('EUR/kg'), '3');
  await fireEvent.press(screen.getByLabelText('Añadir cultivo'));
  expect(await screen.findByText(/Nuevo cultivo no puede llevar código/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Nuevo cultivo'), 'Kiwi');
  await fireEvent.press(screen.getByLabelText('Añadir cultivo'));
  await fireEvent.press(screen.getByText('Guardar precios'));
  await waitFor(async () => expect((await config()).precios.kiwi).toBe(3));
  await fireEvent.press(screen.getByText('Restaurar precios por defecto'));
  await fireEvent.press(screen.getByText('Guardar precios'));
  await waitFor(async () => expect((await config()).precios.kiwi).toBeUndefined());
});

test('carga el huerto de ejemplo y borra los datos solo si se confirma', async () => {
  await montar(<Admin />, DATOS);
  alerta.mockImplementationOnce(() => {});
  await fireEvent.press(await screen.findByText('Borrar mis datos'));
  expect(leer().parcelas).toHaveLength(1);
  await fireEvent.press(screen.getByText('Borrar mis datos'));
  expect(leer().parcelas).toEqual([]);
  await fireEvent.press(screen.getByText('Cargar datos de ejemplo'));
  expect(alerta.mock.calls.at(-1)[2][1].text).toBe('Aceptar');
  expect(leer().parcelas.length).toBeGreaterThan(1);
});

test('cambia roles y borra usuarios, y ensena el error si la nube lo rechaza', async () => {
  const jefa = { id: 'u1', usuario: 'jefa', nombre: 'Jefa', rol: 'admin' };
  const luis = { id: 'u2', usuario: 'luis', nombre: 'Luis', rol: 'usuario', proveedor: 'google' };
  const cambiarRol = jest.fn(async () => null);
  const borrarUsuario = jest.fn(async () => 'Error del servidor');
  const nube = {
    api: jest.fn(async (metodo, ruta) =>
      ruta === '/estadisticas' ? { parcelas: 7, siembras: 1, kilos: 0, litros: 0, porUsuario: { u2: 5 } } : {},
    ),
  };
  const cuenta = { usuarios: [jefa, luis], usuario: jefa, config: configInicial, cambiarRol, borrarUsuario, nube };
  await render(
    <CuentaContext.Provider value={cuenta}>
      <DatosProvider usuarioId="u1">
        <Admin />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
  expect(await screen.findByText(/Google - Usuario - 5 parcelas/)).toBeTruthy();
  expect(screen.queryByText('Quitar admin')).toBeNull();
  await act(async () => fireEvent.press(screen.getByText('Hacer admin')));
  expect(cambiarRol).toHaveBeenCalledWith('u2', 'admin');
  expect(await screen.findByText('Rol cambiado')).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByLabelText('Borrar usuario luis')));
  expect(borrarUsuario).toHaveBeenCalledWith('u2');
  expect(await screen.findByText('Error del servidor')).toBeTruthy();
  expect(screen.queryByLabelText('Borrar usuario jefa')).toBeNull();
});

test('las herramientas y los usuarios salen antes que la lista larga de precios', async () => {
  await montar(<Admin />, DATOS);
  await screen.findByText(/Kilos cosechados entre todos/);
  const titulos = screen.getAllByRole('header').map((x) => x.props.children);
  expect(titulos).toEqual([
    'Modo admin',
    'Estadísticas de la app',
    'Usuarios',
    'Herramientas',
    'Precios de mercado (EUR/kg)',
  ]);
});
