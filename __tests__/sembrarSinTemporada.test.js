import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Siembras from '../src/pantallas/Siembras';
import { ponerTema } from '../src/estilos';
import { temporadaPara } from '../src/temporadas';
import { fechaLocal } from '../src/util';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const parcelas = [{ id: 'p1', nombre: 'Terraza' }];
const siempre = { id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' };
const vieja = { id: 't0', nombre: 'Vieja', inicio: '2020-03-01', fin: '2020-08-31' };

async function sembrar(datos) {
  await montar(<Siembras abrirNuevo onIr={jest.fn()} />, { parcelas, ...datos });
  await fireEvent.changeText(await screen.findByLabelText('Cultivo'), 'Lechuga');
  await fireEvent.press(screen.getByText('Guardar'));
}

beforeEach(() => AsyncStorage.clear());
afterEach(() => ponerTema('claro', 'normal', false));

test('la temporada se crea sola al sembrar', async () => {
  ponerTema('claro', 'normal', true);
  await sembrar({});
  const { siembras, temporadas } = leer();
  expect(temporadas).toHaveLength(1);
  expect(temporadas[0]).toMatchObject(temporadaPara([], fechaLocal()));
  expect(siembras[0].temporadaId).toBe(temporadas[0].id);
});

test('si la ultima temporada ya acabo se crea la de ahora', async () => {
  ponerTema('claro', 'normal', true);
  await sembrar({ temporadas: [vieja] });
  const { siembras, temporadas } = leer();
  expect(temporadas).toHaveLength(2);
  expect(siembras[0].temporadaId).not.toBe('t0');
});

test('si ya hay temporada actual se usa esa', async () => {
  ponerTema('claro', 'normal', true);
  await sembrar({ temporadas: [siempre] });
  expect(leer().temporadas).toHaveLength(1);
  expect(leer().siembras[0].temporadaId).toBe('t1');
});

test('al editar una siembra vieja no cambia de temporada', async () => {
  ponerTema('claro', 'normal', true);
  const siembras = [{ id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't0', fecha: '2020-04-01' }];
  await montar(<Siembras onIr={jest.fn()} />, { parcelas, temporadas: [vieja], siembras });
  await fireEvent.press(await screen.findByText('Tomate'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().temporadas).toHaveLength(1);
  expect(leer().siembras[0].temporadaId).toBe('t0');
});

test('en modo completo tambien se crea sola la que falta', async () => {
  await sembrar({ temporadas: [vieja] });
  const { siembras, temporadas } = leer();
  expect(temporadas).toHaveLength(2);
  expect(temporadas[1]).toMatchObject(temporadaPara([vieja], fechaLocal()));
  expect(siembras[0].temporadaId).toBe(temporadas[1].id);
});

test('en modo completo se puede elegir otra temporada si hay una actual', async () => {
  await montar(<Siembras abrirNuevo onIr={jest.fn()} />, { parcelas, temporadas: [siempre, vieja] });
  await fireEvent.press(await screen.findByText('Más datos (opcional)'));
  expect(screen.getByLabelText('Temporada: Siempre')).toBeTruthy();
});
