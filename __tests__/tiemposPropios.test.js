import { screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { crecimiento } from '../src/crecimiento';
import { diasHastaCosecha, estadoSiembra, fechaCosecha, sumarDias, tiemposPropios } from '../src/cultivos';
import { fechaLocal } from '../src/util';
import Siembras from '../src/pantallas/Siembras';
import { montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

function historial(cultivo, tiempos, variedad) {
  const siembras = tiempos.map((_, i) => ({ id: cultivo + variedad + i, cultivo, variedad, fecha: '2026-03-01' }));
  const cosechas = tiempos.map((d, i) => ({
    id: 'c' + cultivo + variedad + i,
    siembraId: cultivo + variedad + i,
    fecha: sumarDias('2026-03-01', d),
    kilos: 1,
  }));
  return { siembras, cosechas };
}

function juntar(...lista) {
  return { siembras: lista.flatMap((x) => x.siembras), cosechas: lista.flatMap((x) => x.cosechas) };
}

const nueva = { id: 'n', cultivo: 'Tomates', fecha: '2027-04-01' };

test('sin historial se usan los días de la guía', () => {
  const tiempos = tiemposPropios({ siembras: [], cosechas: [] });
  expect(tiempos).toEqual({});
  expect(diasHastaCosecha(nueva, tiempos)).toBe(80);
  expect(fechaCosecha(nueva)).toBe(sumarDias('2027-04-01', 80));
});

test('una sola cosecha no basta para cambiar la fecha', () => {
  expect(diasHastaCosecha(nueva, tiemposPropios(historial('Tomate', [100])))).toBe(80);
});

test('con dos o más se usa la del medio', () => {
  expect(diasHastaCosecha(nueva, tiemposPropios(historial('Tomate', [96, 100])))).toBe(98);
  const tiempos = tiemposPropios(historial('Tomate', [90, 140, 100]));
  expect(tiempos.tomate).toEqual({ dias: 100, veces: 3 });
  expect(estadoSiembra(nueva, [], '2027-04-01', tiempos).faltan).toBe(100);
});

test('cuenta la primera cosecha de cada siembra, no las siguientes', () => {
  const h = historial('Tomate', [90, 90]);
  h.cosechas.unshift({ id: 'x', siembraId: h.siembras[0].id, fecha: '2026-09-01', kilos: 1 });
  expect(tiemposPropios(h).tomate.dias).toBe(90);
});

test('no se fía de fechas imposibles', () => {
  expect(tiemposPropios(historial('Tomate', [2, 3, 400]))).toEqual({});
});

test('la variedad manda si hay bastantes, y si no el cultivo', () => {
  const tiempos = tiemposPropios(
    juntar(historial('Tomate', [70, 72], 'Cherry'), historial('Tomate', [110, 112], 'Raf')),
  );
  expect(diasHastaCosecha({ ...nueva, variedad: 'cherry' }, tiempos)).toBe(71);
  expect(diasHastaCosecha({ ...nueva, variedad: 'Raf' }, tiempos)).toBe(111);
  expect(diasHastaCosecha({ ...nueva, variedad: 'Rosa' }, tiempos)).toBe(91);
});

test('aprende también de cultivos que no están en la guía', () => {
  const tiempos = tiemposPropios(historial('Quinoa', [120, 130]));
  const quinoa = { id: 'q', cultivo: 'quinoa', fecha: '2027-04-01' };
  expect(fechaCosecha(quinoa)).toBeNull();
  expect(fechaCosecha(quinoa, tiempos)).toBe(sumarDias('2027-04-01', 125));
  expect(crecimiento(quinoa, [], '2027-06-01', tiempos).avance).toBeCloseTo(61 / 125);
});

test('un cultivo con nombre raro no rompe las cuentas', () => {
  const tiempos = tiemposPropios(historial('constructor', [50, 60]));
  expect(diasHastaCosecha({ cultivo: 'constructor', fecha: '2027-04-01' }, tiempos)).toBe(55);
  expect(diasHastaCosecha({ cultivo: 'toString', fecha: '2027-04-01' }, tiempos)).toBeNull();
});

test('la planta crece al ritmo de tu huerto', () => {
  const tiempos = tiemposPropios(historial('Tomate', [100, 100]));
  expect(crecimiento(nueva, [], sumarDias('2027-04-01', 80)).fase).toBe('lista');
  expect(crecimiento(nueva, [], sumarDias('2027-04-01', 80), tiempos).fase).toBe('casi');
});

test('en Siembras se explica que la fecha está ajustada', async () => {
  const h = historial('Tomate', [100, 100]);
  h.siembras.push({ ...nueva, fecha: fechaLocal() });
  await montar(<Siembras />, h);
  expect(await screen.findAllByText('Fecha ajustada a tu huerto: aquí tarda unos 100 días.')).toHaveLength(1);
});
