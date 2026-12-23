import { ANCHO_ESCRITORIO, ANCHO_TABLET, columnasPara, letraPestana } from '../src/ancho';

test('en el movil las listas van en una columna', () => {
  expect(columnasPara(412)).toBe(1);
  expect(columnasPara(ANCHO_TABLET - 1)).toBe(1);
});

test('en tablet van en dos columnas', () => {
  expect(columnasPara(ANCHO_TABLET)).toBe(2);
  expect(columnasPara(ANCHO_ESCRITORIO - 1)).toBe(2);
});

test('en pantalla de PC las listas van en dos o tres columnas', () => {
  expect(columnasPara(ANCHO_ESCRITORIO)).toBe(2);
  expect(columnasPara(1200)).toBe(2);
  expect(columnasPara(1920)).toBe(3);
});

test('el texto de las pestañas se achica solo si no cabe', () => {
  const textos = ['Inicio', 'Parcelas', 'Siembras', 'Riegos', 'Cosechas', 'Más'];
  expect(letraPestana(390, textos, 11)).toBe(11);
  expect(letraPestana(390, textos, 15)).toBe(12);
  expect(letraPestana(320, textos, 15)).toBe(10);
  expect(letraPestana(240, textos, 15)).toBe(10);
});
