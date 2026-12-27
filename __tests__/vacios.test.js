import { ponerIdioma, t } from '../src/idioma';
import { loQueFalta, textoVacio } from '../src/vacios';

const nada = { parcelas: [], temporadas: [], siembras: [] };
const conParcela = { ...nada, parcelas: [{ id: 'p1' }] };
const completo = { parcelas: [{ id: 'p1' }], temporadas: [{ id: 't1' }], siembras: [{ id: 's1' }] };

afterEach(() => ponerIdioma('es'));

test('para sembrar pide primero la parcela y luego la temporada', () => {
  expect(loQueFalta('siembras', nada).va).toBe('parcelas');
  expect(loQueFalta('siembras', conParcela).va).toBe('temporadas');
  expect(loQueFalta('siembras', completo)).toBeNull();
  expect(loQueFalta('siembras', conParcela, true)).toBeNull();
  expect(loQueFalta('siembras', nada, true).va).toBe('parcelas');
});

test('regar y apuntar plagas piden parcela, y cosechar pide siembra', () => {
  expect(loQueFalta('riegos', nada).va).toBe('parcelas');
  expect(loQueFalta('plagas', nada).va).toBe('parcelas');
  expect(loQueFalta('riegos', conParcela)).toBeNull();
  expect(loQueFalta('cosechas', nada).va).toBe('parcelas');
  expect(loQueFalta('cosechas', conParcela).va).toBe('siembras');
  expect(loQueFalta('cosechas', completo)).toBeNull();
});

test('crear parcelas, temporadas y semillas no pide nada antes', () => {
  ['parcelas', 'temporadas', 'semillas'].forEach((x) => expect(loQueFalta(x, nada)).toBeNull());
});

test('cada lista explica para que sirve, tambien en ingles', () => {
  const tipos = ['parcelas', 'temporadas', 'siembras', 'riegos', 'cosechas', 'plagas', 'semillas'];
  expect(new Set(tipos.map(textoVacio)).size).toBe(tipos.length);
  expect(textoVacio('otra')).toBe('Todavía no hay nada.');
  ponerIdioma('en');
  const avisos = ['siembras', 'riegos', 'plagas', 'cosechas'].map((x) => loQueFalta(x, nada));
  [...tipos.map(textoVacio), loQueFalta('siembras', conParcela).texto].forEach((x) => expect(t(x)).not.toBe(x));
  avisos.forEach((x) => {
    expect(t(x.texto)).not.toBe(x.texto);
    expect(t(x.boton)).not.toBe(x.boton);
  });
});
