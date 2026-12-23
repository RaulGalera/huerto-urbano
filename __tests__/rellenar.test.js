import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cultivos } from '../src/cultivos';
import { familiaDe, relacion } from '../src/consejos';
import { conflictos, planoVacio, ponerCultivo } from '../src/plano';
import { cuantosCultivos, elegirCompatibles, proponer, rellenar } from '../src/rellenar';
import Plano from '../src/pantallas/Plano';
import { leer, montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const datos = {
  temporadas: [
    { id: 't1', nombre: 'Primavera 2025', inicio: '2025-03-01', fin: '2025-08-31' },
    { id: 't2', nombre: 'Primavera 2026', inicio: '2026-03-01', fin: '2026-08-31' },
  ],
  parcelas: [{ id: 'p1', nombre: 'Bancal' }],
  siembras: [{ id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2025-04-20' }],
  semillas: [{ id: 'e1', cultivo: 'Zanahoria', variedad: 'Nantes' }],
  riegos: [],
  cosechas: [],
  plagas: [],
  ajustes: {},
};
const lugar = { parcelaId: 'p1', temporadaId: 't2' };

test('propone cultivos de la epoca sin repetir familia y primero los que tocan o tienes', () => {
  const lista = proponer(datos, lugar, '2026-05-10');
  expect(lista.every((c) => c.desde === null)).toBe(true);
  expect(lista.length).toBeGreaterThan(3);
  expect(lista.map((c) => familiaDe(c.clave))).not.toContain(familiaDe('tomate'));
  const puntos = lista.map((c) => c.puntos);
  expect(puntos).toEqual([...puntos].sort((a, b) => b - a));
  expect(lista[0].puntos).toBeGreaterThan(0);
  expect(proponer(datos, lugar, '2026-05-10')).toEqual(lista);
});

test('unas semillas caducadas no cuentan', () => {
  const con = (semillas) =>
    proponer({ ...datos, semillas }, lugar, '2026-05-10').filter((c) => c.motivos.includes('tienes'));
  expect(con([{ id: 'e', cultivo: 'Zanahoria' }]).map((c) => c.clave)).toEqual(['zanahoria']);
  expect(con([{ id: 'e', cultivo: 'Zanahoria', caducidad: '2026-01-01' }])).toEqual([]);
});

test('si este mes hay poco que sembrar anade lo de los meses siguientes', () => {
  const lista = proponer({ ...datos, siembras: [], semillas: [] }, lugar, '2026-12-22');
  const luego = lista.filter((c) => c.desde);
  expect(lista.length).toBeGreaterThanOrEqual(5);
  expect(lista[0]).toMatchObject({ clave: 'ajo', desde: null });
  expect(luego.length).toBeGreaterThan(0);
  luego.forEach((c) => expect([1, 2, 3]).toContain(c.desde));
});

test('sin temporada tambien propone', () => {
  expect(proponer(datos, { parcelaId: 'p1' }, '2026-12-22').length).toBeGreaterThan(0);
});

test('los elegidos no se llevan mal entre ellos ni con lo que ya hay', () => {
  for (let mes = 1; mes <= 12; mes++) {
    const lista = proponer(datos, lugar, '2026-' + String(mes).padStart(2, '0') + '-10');
    const plano = ponerCultivo(planoVacio(4, 5), 0, 'cebolla');
    const elegidos = elegirCompatibles(lista, plano);
    expect(elegidos.length).toBeLessThanOrEqual(cuantosCultivos(19));
    [...elegidos, 'cebolla'].forEach((a) =>
      elegidos.forEach((b) => expect([a, b, relacion(a, b)]).not.toContain('enemiga')),
    );
  }
});

test('rellena solo lo vacio, reparte y nunca junta enemigas aunque se elijan', () => {
  const claves = Object.keys(cultivos);
  const enemiga = claves.find((k) => relacion('tomate', k) === 'enemiga');
  for (const [f, c] of [
    [1, 1],
    [1, 12],
    [3, 4],
    [12, 12],
  ]) {
    const plano = ponerCultivo(planoVacio(f, c), 0, 'tomate');
    const r = rellenar(plano, [enemiga, 'lechuga', 'zanahoria', ...claves.slice(0, 6)]);
    expect(r.celdas[0]).toBe('tomate');
    expect(r.celdas).toHaveLength(f * c);
    expect(conflictos(r)).toEqual([]);
  }
  const solo = rellenar(ponerCultivo(planoVacio(1, 3), 0, 'tomate'), [enemiga]);
  expect(solo.celdas).toEqual(['tomate', '', enemiga]);
  const dos = rellenar(planoVacio(2, 4), ['lechuga', 'zanahoria']).celdas;
  expect(dos.filter((x) => x === 'lechuga')).toHaveLength(4);
  expect(dos.filter((x) => x === 'zanahoria')).toHaveLength(4);
  expect(rellenar(planoVacio(), []).celdas.every((x) => x === '')).toBe(true);
});

test('en el plano se rellena, se quita un cultivo y se deshace', async () => {
  await montar(<Plano onCerrar={() => {}} />, { ...datos, siembras: [] });
  await fireEvent.press(await screen.findByText('Rellenar las casillas vacías'));
  await fireEvent.press(screen.getByText('Ponerlos'));
  const celdas = leer().parcelas[0].plano.celdas;
  expect(celdas.filter(Boolean).length).toBeGreaterThan(8);
  expect(screen.getByText(/^Plano relleno/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(leer().parcelas[0].plano.celdas.every((c) => c === '')).toBe(true);
  await fireEvent.press(screen.getByText('Rellenar las casillas vacías'));
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(screen.queryByText('Ponerlos')).toBeNull();
});
