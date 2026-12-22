import { fireEvent, render, screen } from '@testing-library/react-native';
import { basicos, BASICOS, FICHAS, fichasGuia } from '../src/guia';
import { cultivos } from '../src/cultivos';
import { ponerIdioma } from '../src/idioma';
import { claveCultivoCatalogo } from '../src/consejos';
import Guia from '../src/pantallas/Guia';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
let mockAjustes = {};
jest.mock('../src/datos', () => ({ hoy: () => '2026-01-20', useDatos: () => ({ datos: { ajustes: mockAjustes } }) }));

afterEach(() => {
  ponerIdioma('es');
  mockAjustes = {};
});

test('cada cultivo del catalogo tiene su ficha completa en los dos idiomas', () => {
  Object.keys(cultivos).forEach((k) => {
    const f = FICHAS[k];
    expect(f).toBeTruthy();
    expect(['facil', 'media', 'dificil']).toContain(f.dificultad);
    expect(['pleno', 'semisombra']).toContain(f.sol);
    expect(f.distancia).toBeGreaterThan(0);
    expect(f.maceta).toBeGreaterThan(0);
    expect(f.nombreEn).toBeTruthy();
    expect(f.es_consejo).toBeTruthy();
    expect(f.en_consejo).toBeTruthy();
  });
  BASICOS.forEach((b) => {
    expect(b.es.titulo && b.es.texto && b.en.titulo && b.en.texto).toBeTruthy();
  });
});

test('filtra por faciles y por el mes de siembra', () => {
  const todas = fichasGuia('todos', 1);
  expect(todas).toHaveLength(Object.keys(cultivos).length);
  expect(todas[0].dificultad).toBe('facil');
  expect(fichasGuia('faciles', 1).every((f) => f.dificultad === 'facil')).toBe(true);
  const enero = fichasGuia('mes', 1).map((f) => f.clave);
  expect(enero).toContain('ajo');
  expect(enero).not.toContain('tomate');
});

test('muestra nombres y consejos en ingles', () => {
  const f = fichasGuia('todos', 1, 'en').find((x) => x.clave === 'calabacin');
  expect(f.nombre).toBe('courgette');
  expect(f.consejo).toBe(FICHAS.calabacin.en_consejo);
  expect(basicos('en')[0].titulo).toBe('Look for sun');
  expect(fichasGuia('todos', 1, 'es').find((x) => x.clave === 'calabacin').nombre).toBe('calabacín');
});

test('la pantalla filtra y vuelve', async () => {
  const onCerrar = jest.fn();
  await render(<Guia onCerrar={onCerrar} mes={1} />);
  expect(screen.getByText('Guía de cultivos')).toBeTruthy();
  expect(screen.getByText('Busca sol')).toBeTruthy();
  expect(screen.getByText('tomate')).toBeTruthy();
  await fireEvent.press(screen.getByText('Para sembrar ahora'));
  expect(screen.queryByText('tomate')).toBeNull();
  expect(screen.getByText('ajo')).toBeTruthy();
  expect(screen.getAllByLabelText('Dificultad: Fácil').length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByLabelText('Volver'));
  expect(onCerrar).toHaveBeenCalled();
});

test('la pantalla sale en ingles', async () => {
  ponerIdioma('en');
  await render(<Guia onCerrar={() => {}} mes={1} />);
  expect(screen.getByText('Crop guide')).toBeTruthy();
  expect(screen.getByText('tomato')).toBeTruthy();
  expect(screen.getByText('Sow now')).toBeTruthy();
});

test('la guia cambia los meses segun el clima y dice hasta cuando', async () => {
  mockAjustes = { zona: 'calida' };
  await render(<Guia onCerrar={() => {}} mes={1} />);
  expect(screen.getByText(/Fechas para clima cálido/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Para sembrar ahora'));
  expect(screen.getByText('tomate')).toBeTruthy();
  expect(screen.getAllByText('Ahora se puede sembrar, hasta el 31 de mayo').length).toBeGreaterThan(0);
});

test('el nombre en ingles de cada ficha se reconoce como su cultivo', () => {
  Object.keys(FICHAS).forEach((k) => expect(claveCultivoCatalogo(FICHAS[k].nombreEn)).toBe(k));
});
