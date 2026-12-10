import { ANCHO_ESCRITORIO, columnasPara } from '../src/ancho';

test('en movil y tablet pequena las listas van en una columna', () => {
  expect(columnasPara(412)).toBe(1);
  expect(columnasPara(ANCHO_ESCRITORIO - 1)).toBe(1);
});

test('en pantalla de PC las listas van en dos o tres columnas', () => {
  expect(columnasPara(ANCHO_ESCRITORIO)).toBe(2);
  expect(columnasPara(1200)).toBe(2);
  expect(columnasPara(1920)).toBe(3);
});
