import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Formulario from '../src/componentes/Formulario';
import { elegirFoto } from '../src/fotos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/fotos', () => ({ ...jest.requireActual('../src/fotos'), elegirFoto: jest.fn() }));
jest.mock('../src/datos', () => ({ useDatos: () => ({ leerFoto: async () => null }) }));

const FOTO = 'data:image/jpeg;base64,/9j/';
const campos = [{ clave: 'fotos', etiqueta: 'Fotos', tipo: 'fotos' }];
let pendientes;
let guardar;

beforeEach(async () => {
  pendientes = [];
  guardar = jest.fn();
  elegirFoto.mockImplementation(({ alElegir }) => {
    alElegir();
    return new Promise((bien, mal) => pendientes.push({ bien, mal }));
  });
  await render(<Formulario titulo="Prueba" campos={campos} inicial={{}} onGuardar={guardar} onCerrar={() => {}} />);
});

test('dos fotos elegidas seguidas se quedan las dos aunque acaben al reves', async () => {
  await fireEvent.press(screen.getByText('Añadir foto'));
  await fireEvent.press(screen.getByText('Añadir foto'));
  await act(async () => pendientes[1].bien(FOTO + 'BBBB'));
  await act(async () => pendientes[0].bien(FOTO + 'AAAA'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(guardar.mock.calls[0][0].fotos.map((f) => f.datos)).toEqual([FOTO + 'BBBB', FOTO + 'AAAA']);
});

test('guardar con una foto a medias espera a que este lista', async () => {
  await fireEvent.press(screen.getByText('Añadir foto'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(guardar).not.toHaveBeenCalled();
  expect(screen.getByText('Preparando la foto...')).toBeTruthy();
  await act(async () => pendientes[0].bien(FOTO + 'AAAA'));
  expect(guardar).toHaveBeenCalledTimes(1);
  expect(guardar.mock.calls[0][0].fotos).toHaveLength(1);
});

test('si la foto falla no se guarda sin avisar', async () => {
  await fireEvent.press(screen.getByText('Añadir foto'));
  await fireEvent.press(screen.getByText('Guardar'));
  await act(async () => pendientes[0].mal(new Error('rota')));
  expect(guardar).not.toHaveBeenCalled();
  expect(screen.getByText('No se pudo abrir la foto')).toBeTruthy();
  expect(screen.getByText('Guardar')).toBeTruthy();
});
