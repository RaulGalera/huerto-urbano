import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DIAS_POR_PAGINA, diasDelDiario, recuerdos } from '../src/diario';
import { sumarDias } from '../src/cultivos';
import Diario from '../src/pantallas/Diario';
import { fechaLocal } from '../src/util';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const datos = {
  temporadas: [],
  parcelas: [
    { id: 'p1', nombre: 'Bancal' },
    { id: 'p2', nombre: 'Macetas' },
  ],
  siembras: [
    {
      id: 's1',
      cultivo: 'Tomate',
      variedad: 'Raf',
      parcelaId: 'p1',
      fecha: '2026-04-01',
      cantidad: 4,
      notas: 'Con caña',
    },
    { id: 's2', cultivo: 'Fresa', parcelaId: 'p2', fecha: '2026-04-01' },
  ],
  cosechas: [
    { id: 'c2', siembraId: 's1', fecha: '2026-07-20', kilos: 2, fotos: ['f1'] },
    { id: 'c1', siembraId: 's1', fecha: '2026-07-01', kilos: 1.5 },
    { id: 'c3', siembraId: 'borrada', fecha: '2026-07-01', kilos: 9 },
  ],
  plagas: [
    { id: 'x1', parcelaId: 'p1', siembraId: 's1', fecha: '2026-06-01', problema: 'Pulgón', tratamiento: 'Jabón' },
  ],
  riegos: [
    { id: 'r1', parcelaId: 'p1', fecha: '2026-07-01' },
    { id: 'r2', parcelaId: 'p2', fecha: '2026-07-01' },
    { id: 'r3', parcelaId: 'p1', fecha: '2026-07-01' },
    { id: 'r4', parcelaId: 'p1', fecha: '2026-07-02', auto: 'si' },
  ],
};

const MENOS_LA_FECHA = [
  ...['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate'],
  ...['nextTick', 'queueMicrotask', 'performance', 'hrtime', 'requestAnimationFrame', 'cancelAnimationFrame'],
];

afterEach(() => jest.useRealTimers());

test('junta todo por días, del más nuevo al más viejo', () => {
  const dias = diasDelDiario(datos);
  expect(dias.map((d) => d.fecha)).toEqual(['2026-07-20', '2026-07-01', '2026-06-01', '2026-04-01']);
  expect(dias[1].entradas.map((x) => x.tipo)).toEqual(['cosecha', 'riego']);
  expect(dias[1].entradas[0]).toMatchObject({ primera: true, nombre: 'Tomate Raf', kilos: 1.5 });
  expect(dias[0].entradas[0].primera).toBe(false);
});

test('los riegos del mismo día van juntos y los automáticos no salen', () => {
  const riego = diasDelDiario(datos)[1].entradas[1];
  expect(riego.lugar).toBe('Bancal, Macetas');
  expect(diasDelDiario(datos, { conRiegos: false }).flatMap((d) => d.entradas.map((x) => x.tipo))).not.toContain(
    'riego',
  );
});

test('se puede ver una sola parcela', () => {
  const dias = diasDelDiario(datos, { parcelaId: 'p2' });
  expect(dias.map((d) => d.fecha)).toEqual(['2026-07-01', '2026-04-01']);
  expect(dias[0].entradas[0].lugar).toBe('Macetas');
  expect(dias[1].entradas).toHaveLength(1);
});

test('recuerda lo de hace un año, primero lo que tiene foto', () => {
  expect(recuerdos(datos, '2027-07-14').map((x) => x.id)).toEqual(['cc2']);
  expect(recuerdos(datos, '2027-07-05').map((x) => x.id)).toEqual(['cc1']);
  expect(recuerdos(datos, '2027-01-05')).toEqual([]);
  expect(recuerdos({ ...datos, siembras: [{ ...datos.siembras[0], fecha: '2027-02-25' }] }, '2028-02-29')).toHaveLength(
    1,
  );
});

test('la pantalla enseña cada entrada con sus detalles y los riegos si se piden', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 23, 12), doNotFake: MENOS_LA_FECHA });
  await montar(<Diario onCerrar={jest.fn()} />, datos);
  expect(await screen.findByText('Primera cosecha de Tomate Raf: 1,5 kg')).toBeTruthy();
  expect(screen.getByText('Cosecha de Tomate Raf: 2 kg')).toBeTruthy();
  expect(screen.getByLabelText('Foto 1, Tomate Raf')).toBeTruthy();
  expect(screen.getByText('Pulgón en Tomate Raf')).toBeTruthy();
  expect(screen.getByText('Bancal - Tratamiento: Jabón')).toBeTruthy();
  expect(screen.getByText('Con caña')).toBeTruthy();
  expect(screen.queryByText('Riego')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Ver también los riegos'));
  expect(screen.getByText('Riego')).toBeTruthy();
  await fireEvent.press(screen.getAllByText('Macetas')[0]);
  expect(screen.queryByText(/ (de|en) Tomate/)).toBeNull();
});

test('los días antiguos salen al pedirlos', async () => {
  const siembras = Array.from({ length: DIAS_POR_PAGINA + 1 }, (_, i) => ({
    id: 's' + i,
    cultivo: 'Ajo',
    parcelaId: 'p1',
    fecha: sumarDias(fechaLocal(), -i),
  }));
  await montar(<Diario onCerrar={jest.fn()} />, { siembras, parcelas: [datos.parcelas[0]] });
  expect(await screen.findAllByText('Siembra de Ajo')).toHaveLength(DIAS_POR_PAGINA);
  await fireEvent.press(screen.getByText('Ver días anteriores'));
  expect(screen.getAllByText('Siembra de Ajo')).toHaveLength(DIAS_POR_PAGINA + 1);
  expect(screen.queryByText('Ver días anteriores')).toBeNull();
});

test('sin nada apuntado explica para qué sirve', async () => {
  await montar(<Diario onCerrar={jest.fn()} />, {});
  expect(await screen.findByText(/^Aquí irá saliendo/)).toBeTruthy();
  expect(screen.queryByLabelText('Ver también los riegos')).toBeNull();
});
