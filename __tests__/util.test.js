import { fechaLocal, leerFecha, leerNumero, numero, opcionesSiembra, verFecha } from '../src/util';
import { normalizar, precioDe } from '../src/precios';

test('convierte fechas entre DD/MM/AAAA e ISO', () => {
  expect(verFecha('2026-03-05')).toBe('05/03/2026');
  expect(leerFecha('5/3/2026')).toBe('2026-03-05');
  expect(leerFecha('31/02/2026')).toBeNull();
  expect(leerFecha('hola')).toBeNull();
});

test('formatea numeros con coma', () => {
  expect(numero(2.25, 1)).toBe('2,3');
  expect(numero(3, 0)).toBe('3');
  expect(numero(4)).toBe('4');
  expect(numero(10.04)).toBe('10');
  expect(numero(4, 2)).toBe('4,00');
});

test('busca precios sin importar mayusculas, acentos ni plurales', () => {
  const config = { precios: { calabacin: 1.6, 'judia verde': 3.5 } };
  expect(normalizar('  Calabacín ')).toBe('calabacin');
  expect(precioDe(config, 'CALABACINES')).toBe(1.6);
  expect(precioDe(config, 'Judia  verde')).toBe(3.5);
  expect(precioDe({ precios: { tomate: 2 } }, 'Tomates')).toBe(2);
  expect(precioDe(config, 'kiwano')).toBeNull();
});

test('cultivosDe junta nombres repetidos y los ordena', () => {
  const { cultivosDe } = require('../src/cultivos');
  const lista = cultivosDe([{ cultivo: 'tomate' }, { cultivo: ' Tomate ' }, { cultivo: 'Lechuga' }, { cultivo: '' }]);
  expect(lista).toEqual([
    { id: 'lechuga', texto: 'Lechuga' },
    { id: 'tomate', texto: 'Tomate' },
  ]);
});

test('fechaLocal usa la fecha del movil, no la de UTC', () => {
  expect(fechaLocal(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  expect(fechaLocal(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
});

test('fechaLarga escribe el día de la semana y el mes', () => {
  const { fechaLarga } = require('../src/util');
  const { ponerIdioma } = require('../src/idioma');
  expect(fechaLarga('2026-12-15')).toBe('Martes, 15 de diciembre');
  ponerIdioma('en');
  expect(fechaLarga('2026-12-15')).toBe('Tuesday, December 15');
  ponerIdioma('es');
  expect(fechaLarga('mal')).toBe('');
});

test('al elegir una siembra, las que se llaman igual se distinguen por la fecha', () => {
  const parcelas = [{ id: 'p1', nombre: 'Macetas' }];
  const siembras = [
    { id: 'a', cultivo: 'Rábano', parcelaId: 'p1', fecha: '2026-12-01' },
    { id: 'b', cultivo: 'Fresa', parcelaId: 'p1', fecha: '2026-11-01' },
    { id: 'c', cultivo: 'Rábano', parcelaId: 'p1', fecha: '2026-06-06' },
  ];
  expect(opcionesSiembra(siembras, parcelas)).toEqual([
    { valor: 'a', texto: 'Rábano - Macetas (01/12/2026)' },
    { valor: 'b', texto: 'Fresa - Macetas' },
    { valor: 'c', texto: 'Rábano - Macetas (06/06/2026)' },
  ]);
});

test('lee numeros con coma o con punto y no inventa un cero', () => {
  expect(leerNumero('1,5')).toBe(1.5);
  expect(leerNumero('2.25')).toBe(2.25);
  expect(leerNumero(0)).toBe(0);
  expect(leerNumero('')).toBeNull();
  expect(leerNumero(undefined)).toBeNull();
  expect(leerNumero('dos')).toBeNull();
});
