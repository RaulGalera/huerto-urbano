import { exportarCopia } from '../src/copia';
import { filtrar } from '../src/util';

const datos = {
  temporadas: [{ id: 't1', nombre: 'Primavera' }],
  parcelas: [{ id: 'p1', nombre: 'Bancal 1' }],
  siembras: [],
  riegos: [],
  cosechas: [],
  ajustes: { ciudad: { nombre: 'Madrid' } },
};

test('exporta los datos del huerto sin los ajustes', () => {
  const copia = JSON.parse(exportarCopia(datos));
  expect(copia.app).toBe('huerto-urbano');
  expect(copia.temporadas).toEqual(datos.temporadas);
  expect(copia.parcelas).toEqual(datos.parcelas);
  expect(copia.ajustes).toBeUndefined();
});

test('filtra sin importar mayusculas ni acentos', () => {
  const lista = [{ n: 'Tomate cherry' }, { n: 'Calabacín' }, { n: 'Judia verde' }];
  expect(filtrar(lista, 'TOMATE', (x) => x.n)).toHaveLength(1);
  expect(filtrar(lista, 'calabacín', (x) => x.n)).toHaveLength(1);
  expect(filtrar(lista, '  ', (x) => x.n)).toHaveLength(3);
});
