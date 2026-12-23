import { fireEvent, screen, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dondeSembrar, textoMotivos } from '../src/dondeSembrar';
import { ponerTema } from '../src/estilos';
import Siembras from '../src/pantallas/Siembras';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());
afterEach(() => ponerTema('claro'));

const datos = {
  temporadas: [
    { id: 't1', nombre: 'Verano 2026', inicio: '2026-03-01', fin: '2026-08-31' },
    { id: 't2', nombre: 'Verano 2027', inicio: '2027-03-01' },
  ],
  parcelas: [
    { id: 'p1', nombre: 'Norte', metros: 6 },
    { id: 'p2', nombre: 'Sur', metros: 6 },
    { id: 'p3', nombre: 'Este', metros: 6 },
  ],
  siembras: [{ id: 's1', cultivo: 'Pimiento', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20' }],
  cosechas: [],
  riegos: [],
  plagas: [],
  semillas: [],
  ajustes: {},
};
const tomate = { cultivo: 'Tomate', temporadaId: 't2', fecha: '20/04/2027', cantidad: '4' };

test('no recomienda la parcela donde ya hubo la misma familia', () => {
  expect(dondeSembrar(datos, tomate).map((x) => x.nombre)).toEqual(['Este', 'Sur']);
});

test('gana la que tiene buena compañía y pierde la que tiene mala', () => {
  const siembras = [
    { id: 'a', cultivo: 'Apio', parcelaId: 'p2', temporadaId: 't2', fecha: '2027-04-01' },
    { id: 'b', cultivo: 'Patata', parcelaId: 'p3', temporadaId: 't2', fecha: '2027-04-01' },
  ];
  const r = dondeSembrar({ ...datos, siembras }, tomate);
  expect(r.map((x) => x.nombre)).toEqual(['Sur', 'Norte']);
  expect(textoMotivos(r[0].motivos)).toBe('Se lleva bien con apio, hay sitio');
});

test('una parcela llena no se recomienda', () => {
  const siembras = [
    { id: 'a', cultivo: 'Calabaza', parcelaId: 'p2', temporadaId: 't2', fecha: '2027-04-01', cantidad: 9 },
  ];
  expect(dondeSembrar({ ...datos, siembras }, tomate).map((x) => x.nombre)).toEqual(['Este', 'Norte']);
});

test('si ninguna va bien sale la menos mala con su motivo', () => {
  const siembras = datos.parcelas.map((p, i) => ({
    id: 's' + i,
    cultivo: 'Pimiento',
    parcelaId: p.id,
    temporadaId: 't1',
    fecha: '2026-04-20',
  }));
  const parcelas = datos.parcelas.map((p) => ({ ...p, metros: p.id === 'p2' ? 6 : 0.1 }));
  const r = dondeSembrar({ ...datos, siembras, parcelas }, tomate);
  expect(r).toHaveLength(1);
  expect(r[0].nombre).toBe('Sur');
  expect(textoMotivos(r[0].motivos)).toBe('Hubo pimiento en Verano 2026, hay sitio');
});

test('se calla si da igual, falta el cultivo o solo hay una parcela', () => {
  expect(dondeSembrar({ ...datos, siembras: [] }, tomate)).toEqual([]);
  expect(dondeSembrar(datos, { ...tomate, cultivo: '' })).toEqual([]);
  expect(dondeSembrar(datos, { ...tomate, cultivo: 'Cosa rara' })).toEqual([]);
  expect(dondeSembrar(datos, { ...tomate, fecha: '20/04' })).toEqual([]);
  expect(dondeSembrar({ ...datos, parcelas: datos.parcelas.slice(0, 1) }, tomate)).toEqual([]);
});

const abiertos = { ...datos, temporadas: [datos.temporadas[0], { id: 't2', nombre: 'Ahora', inicio: '2026-09-01' }] };

test('al sembrar se elige la parcela recomendada con un toque', async () => {
  await montar(<Siembras abrirNuevo inicial={{ valores: { cultivo: 'Tomate' } }} />, abiertos, { modo: 'completo' });
  const grupo = await screen.findByLabelText('Dónde le va mejor:');
  expect(within(grupo).queryByText('Norte')).toBeNull();
  await fireEvent.press(within(grupo).getByText('Sur'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras.find((s) => s.cultivo === 'Tomate').parcelaId).toBe('p2');
});

test('no sale en el modo sencillo', async () => {
  ponerTema('claro', 'normal', true);
  await montar(<Siembras abrirNuevo inicial={{ valores: { cultivo: 'Tomate' } }} />, abiertos);
  expect(await screen.findByText('Guardar')).toBeTruthy();
  expect(screen.queryByText('Dónde le va mejor:')).toBeNull();
});

test('no sale al editar una siembra', async () => {
  await montar(<Siembras />, { ...abiertos, temporadas: abiertos.temporadas.slice(0, 1) });
  await fireEvent.press(await screen.findByText('Pimiento'));
  expect(screen.getByText('Editar siembra')).toBeTruthy();
  expect(screen.queryByText('Dónde le va mejor:')).toBeNull();
});
