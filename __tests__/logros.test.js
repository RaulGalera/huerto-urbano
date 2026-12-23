import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sumarDias } from '../src/cultivos';
import { crearDatosEjemplo } from '../src/ejemplo';
import { ponerIdioma, t } from '../src/idioma';
import { calcularLogros, LOGROS } from '../src/logros';
import Diario from '../src/pantallas/Diario';
import { fechaLocal, verFecha } from '../src/util';
import { montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const HOY = '2026-12-01';
const vacio = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], plagas: [] };

beforeEach(() => AsyncStorage.clear());

function logro(datos, id, dia = HOY) {
  return calcularLogros({ ...vacio, ...datos }, dia).find((l) => l.id === id);
}

function cosechas(lista) {
  return {
    siembras: lista.map(([cultivo, , , temporadaId], i) => ({
      id: 's' + i,
      cultivo,
      fecha: '2025-01-01',
      temporadaId,
    })),
    cosechas: lista.map(([, fecha, kilos], i) => ({ id: 'c' + i, siembraId: 's' + i, fecha, kilos })),
  };
}

test('un huerto vacío no tiene logros', () => {
  expect(calcularLogros(vacio, HOY).every((l) => !l.hecho && l.valor === 0 && l.fecha === null)).toBe(true);
});

test('los kilos se suman por fecha y guardan el día en que se llega', () => {
  const datos = cosechas([
    ['Tomate', '2026-08-01', 6],
    ['Ajo', '2026-06-01', 3.9],
    ['Fresa', '2026-05-01', 0.1],
    ['Haba', '2026-09-01', 5],
  ]);
  expect(logro(datos, 'kilos10')).toMatchObject({ hecho: true, fecha: '2026-08-01', valor: 15 });
  expect(logro(datos, 'kilos50')).toMatchObject({ hecho: false, valor: 15 });
});

test('el mismo cultivo escrito de otra forma cuenta una vez', () => {
  const datos = cosechas([
    ['Tomate', '2026-08-01', 1],
    ['tomates', '2026-08-02', 1],
    ['Ajo', '2026-08-03', 1],
  ]);
  expect(logro(datos, 'cultivos5').valor).toBe(2);
});

test('las cuatro estaciones y las temporadas', () => {
  const datos = cosechas([
    ['Ajo', '2026-01-15', 1, 't1'],
    ['Ajo', '2026-04-15', 1, 't1'],
    ['Ajo', '2026-07-15', 1, 't2'],
    ['Ajo', '2026-10-30', 1, 't2'],
  ]);
  expect(logro(datos, 'estaciones')).toMatchObject({ hecho: true, fecha: '2026-10-30' });
  expect(logro(datos, 'temporadas')).toMatchObject({ hecho: true, fecha: '2026-07-15' });
});

test('la racha cuenta los días seguidos y no se pierde al parar', () => {
  const riegos = [0, 1, 2, 3, 4, 5, 6, 20, 21].map((d) => ({ id: 'r' + d, fecha: sumarDias('2026-06-01', d) }));
  expect(logro({ riegos }, 'semana')).toMatchObject({ hecho: true, fecha: '2026-06-07', valor: 7 });
  expect(logro({ riegos: riegos.filter((r) => r.id !== 'r3') }, 'semana')).toMatchObject({ hecho: false, valor: 3 });
});

test('no cuenta lo que tiene fecha de mañana ni las cosechas sin siembra', () => {
  const datos = cosechas([['Tomate', '2026-12-02', 20]]);
  expect(logro(datos, 'cosecha').hecho).toBe(false);
  expect(logro({ cosechas: [{ id: 'c', siembraId: 'x', fecha: '2026-01-01', kilos: 20 }] }, 'kilos10').valor).toBe(0);
});

test('fotos y problemas superados', () => {
  const datos = {
    siembras: [{ id: 's', cultivo: 'Ajo', fecha: '2026-02-01', fotos: ['1', '2', '3', '4', '5', '6'] }],
    cosechas: [{ id: 'c', siembraId: 's', fecha: '2026-06-01', kilos: 1, fotos: ['7', '8', '9', '10'] }],
    plagas: [
      { id: 'p', fecha: '2026-03-01', resultado: 'mal' },
      { id: 'q', fecha: '2026-04-01', resultado: 'bien' },
    ],
  };
  expect(logro(datos, 'fotos')).toMatchObject({ hecho: true, fecha: '2026-06-01' });
  expect(logro(datos, 'problema')).toMatchObject({ hecho: true, fecha: '2026-04-01', valor: 1 });
});

test('todos los logros están en inglés', () => {
  ponerIdioma('en');
  LOGROS.forEach((l) => {
    expect(t(l.nombre)).not.toBe(l.nombre);
    expect(t(l.que)).not.toBe(l.que);
  });
  ponerIdioma('es');
});

test('el diario enseña los logros conseguidos y lo que falta', async () => {
  const hoy = fechaLocal();
  await montar(<Diario onCerrar={jest.fn()} />, crearDatosEjemplo(hoy));
  await fireEvent.press(await screen.findByText('Logros'));
  expect(screen.getByText(/^\d+ de 12 logros conseguidos$/)).toBeTruthy();
  expect(
    screen.getByLabelText('Manos a la tierra, Tu primera siembra, Conseguido el ' + verFecha(sumarDias(hoy, -250))),
  ).toBeTruthy();
  expect(screen.getByLabelText('Álbum del huerto, 10 fotos de tus plantas, 0 de 10')).toBeTruthy();
  await fireEvent.press(screen.getByText('Día a día'));
  expect(screen.queryByText('Por conseguir')).toBeNull();
});
