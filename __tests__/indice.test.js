import { delGrupo, porId } from '../src/indice';
import { ultimaAgua } from '../src/avisos';
import { fechaLarga, ordenarPorFecha } from '../src/util';
import { ponerIdioma } from '../src/idioma';

const lista = [
  { id: 'a', padre: '1' },
  { id: 'b', padre: '2' },
  { id: 'c', padre: '1' },
  { id: 'a', padre: '3' },
];

test('porId encuentra lo mismo que find', () => {
  ['a', 'b', 'c', 'z', undefined].forEach((id) => expect(porId(lista, id)).toBe(lista.find((x) => x.id === id)));
});

test('delGrupo da lo mismo que filter y en el mismo orden', () => {
  ['1', '2', '3', 'z'].forEach((p) => expect(delGrupo(lista, 'padre', p)).toEqual(lista.filter((x) => x.padre === p)));
  expect(delGrupo(lista, 'id', 'b')).toEqual([lista[1]]);
});

test('una lista nueva no usa el indice de la anterior', () => {
  porId(lista, 'a');
  expect(porId([...lista, { id: 'n' }], 'n')).toEqual({ id: 'n' });
  expect(porId([], 'a')).toBeUndefined();
});

test('ordenarPorFecha pone lo ultimo primero y respeta el orden de llegada en el mismo dia', () => {
  const r = ordenarPorFecha([
    { id: 1, fecha: '2026-01-02' },
    { id: 2, fecha: '2026-10-01' },
    { id: 3, fecha: '2026-01-02' },
    { id: 4, fecha: '2025-12-31' },
  ]);
  expect(r.map((x) => x.id)).toEqual([2, 1, 3, 4]);
});

test('la ultima agua es el riego mas reciente que no sea futuro', () => {
  const datos = {
    riegos: [
      { parcelaId: 'p', fecha: '2026-05-01' },
      { parcelaId: 'p', fecha: '2026-05-09' },
      { parcelaId: 'p', fecha: '2026-05-20' },
      { parcelaId: 'q', fecha: '2026-05-10' },
    ],
  };
  expect(ultimaAgua(datos, { id: 'p' }, '2026-05-10')).toMatchObject({ fecha: '2026-05-09', dias: 1 });
  expect(ultimaAgua(datos, { id: 'x' }, '2026-05-10')).toBeNull();
});

test('fechaLarga recuerda cada fecha en su idioma', () => {
  expect(fechaLarga('2026-12-23')).toBe('Miércoles, 23 de diciembre');
  ponerIdioma('en');
  expect(fechaLarga('2026-12-23')).toBe('Wednesday, December 23');
  ponerIdioma('es');
  expect(fechaLarga('2026-12-23')).toBe('Miércoles, 23 de diciembre');
  expect([fechaLarga(''), fechaLarga(undefined), fechaLarga('ayer')]).toEqual(['', '', '']);
});
