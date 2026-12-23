import { screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Inicio from '../src/pantallas/Inicio';
import Parcelas from '../src/pantallas/Parcelas';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/util', () => ({ ...jest.requireActual('../src/util'), fechaLocal: () => '2026-09-05' }));

const verano = { id: 'v', nombre: 'Verano 2026', inicio: '2026-03-01', fin: '2026-08-31' };
const otono = { id: 'o', nombre: 'Otoño 2026', inicio: '2026-09-01', fin: '2027-02-28' };
const tomate = { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 'v', fecha: '2026-06-20' };
const espinaca = { id: 's2', cultivo: 'Espinaca', parcelaId: 'p2', temporadaId: 'o', fecha: '2026-09-02' };
const datos = {
  temporadas: [verano, otono],
  parcelas: [
    { id: 'p1', nombre: 'Bancal 1' },
    { id: 'p2', nombre: 'Bancal 2' },
  ],
  siembras: [tomate, espinaca],
  riegos: [{ id: 'r', parcelaId: 'p2', fecha: '2026-09-05' }],
  cosechas: [],
  plagas: [],
  ajustes: {},
};

beforeEach(() => AsyncStorage.clear());

test('el inicio ensena las plantas de la temporada anterior y avisa de regarlas', async () => {
  await montar(<Inicio onIr={jest.fn()} onPerfil={jest.fn()} />, datos);
  expect(await screen.findByText('Tus plantas tienen sed')).toBeTruthy();
  expect(screen.getByLabelText('Ya he regado Bancal 1')).toBeTruthy();
  expect(screen.getByText('Tomate')).toBeTruthy();
  expect(screen.getByText('Espinaca')).toBeTruthy();
});

test('las parcelas dicen lo que tienen plantado de antes', async () => {
  await montar(<Parcelas onIr={jest.fn()} />, datos);
  expect(await screen.findByText('Cultivos: Tomate')).toBeTruthy();
  expect(screen.getByText('Cultivos: Espinaca')).toBeTruthy();
});
