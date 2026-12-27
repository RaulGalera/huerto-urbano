import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ultimosDias } from '../src/cultivos';
import { ponerTema } from '../src/estilos';
import { planoASiembras } from '../src/planoASiembras';
import { nombreCultivo } from '../src/precios';
import { fechaLocal, mayuscula } from '../src/util';
import Plano from '../src/pantallas/Plano';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());
afterEach(() => ponerTema('claro'));

const plano = (celdas) => ({ filas: 1, columnas: celdas.length, celdas });
const base = { temporadas: [], siembras: [], cosechas: [], ajustes: {} };
const parcela = { id: 'p1', nombre: 'Bancal', metros: 4 };

test('junta las casillas de cada cultivo y calcula las plantas que caben', () => {
  const r = planoASiembras(base, parcela, plano(['tomate', 'tomate', 'lechuga', '']), '2027-04-10');
  expect(r.map((x) => [x.clave, x.casillas, x.plantas])).toEqual([
    ['tomate', 2, 8],
    ['lechuga', 1, 11],
  ]);
  expect(r.every((x) => x.epoca.enEpoca && !x.sembrado)).toBe(true);
});

test('sin metros no se inventa las plantas y siempre cabe al menos una', () => {
  const sinMetros = planoASiembras(base, { id: 'p1' }, plano(['tomate']), '2027-04-10');
  expect(sinMetros[0].plantas).toBeNull();
  const pequena = planoASiembras(base, { id: 'p1', metros: 0.1 }, plano(['calabaza']), '2027-04-10');
  expect(pequena[0].plantas).toBe(1);
  expect(planoASiembras(base, parcela, plano(['', '']), '2027-04-10')).toEqual([]);
});

test('sabe lo que ya está sembrado en esa parcela, y lo recogido no cuenta', () => {
  const siembras = [
    { id: 'a', cultivo: 'Tomates', parcelaId: 'p1', fecha: '2027-04-01' },
    { id: 'b', cultivo: 'Lechuga', parcelaId: 'p2', fecha: '2027-04-01' },
    { id: 'c', cultivo: 'Ajo', parcelaId: 'p1', fecha: '2026-11-01' },
  ];
  const cosechas = [{ id: 'c1', siembraId: 'c', fecha: '2027-03-01' }];
  const r = planoASiembras({ ...base, siembras, cosechas }, parcela, plano(['tomate', 'lechuga', 'ajo']), '2027-04-10');
  expect(r.map((x) => x.sembrado)).toEqual([true, false, false]);
  expect(r[2].epoca.enEpoca).toBe(false);
});

const ahora = ultimosDias(fechaLocal(), undefined, 400)[0].clave;
const abrir = async () => fireEvent.press(await screen.findByText('Apuntar lo que siembres del plano'));
const datos = { ...base, parcelas: [{ ...parcela, metros: '', plano: plano([ahora, '']) }] };

test('desde el plano se va a sembrar con el cultivo y la parcela puestos', async () => {
  const onIr = jest.fn();
  const onCerrar = jest.fn();
  await montar(<Plano onCerrar={onCerrar} onIr={onIr} />, datos);
  await abrir();
  await fireEvent.press(screen.getByLabelText('Sembrar ' + nombreCultivo(ahora)));
  expect(onCerrar).toHaveBeenCalled();
  expect(onIr).toHaveBeenCalledWith('siembras', true, {
    valores: { cultivo: mayuscula(nombreCultivo(ahora)), parcelaId: 'p1' },
  });
});

test('lo ya sembrado lo dice y no deja repetirlo', async () => {
  const siembras = [{ id: 's1', cultivo: ahora, parcelaId: 'p1', fecha: fechaLocal() }];
  await montar(<Plano onCerrar={jest.fn()} onIr={jest.fn()} />, { ...datos, siembras });
  await abrir();
  expect(screen.getByText('Ya está sembrado')).toBeTruthy();
  expect(screen.queryByLabelText('Sembrar ' + nombreCultivo(ahora))).toBeNull();
});

test('en el modo sencillo no sale', async () => {
  ponerTema('claro', 'normal', true);
  await montar(<Plano onCerrar={jest.fn()} onIr={jest.fn()} />, datos);
  expect(await screen.findByText('Plano del huerto')).toBeTruthy();
  expect(screen.queryByText('Apuntar lo que siembres del plano')).toBeNull();
});
