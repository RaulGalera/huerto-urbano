import { cultivos } from '../src/cultivos';
import { buscarProblemas, PROBLEMAS, SINTOMAS, sintomasDe, ZONAS } from '../src/problemas';

const ids = (cultivo, marcados) => buscarProblemas(cultivo, marcados).map((p) => p.id);

test('cada problema tiene síntomas que existen y textos en los dos idiomas', () => {
  const conocidos = SINTOMAS.map((s) => s.id);
  Object.values(PROBLEMAS).forEach((p) => {
    expect(p.sintomas.every((s) => conocidos.includes(s))).toBe(true);
    expect(Object.keys(p.es)).toEqual(Object.keys(p.en));
    expect(Boolean(p.es.tratamiento)).toBe(p.clase !== 'cuidado');
    (p.cultivos || []).forEach((c) => expect(cultivos[c]).toBeTruthy());
    (p.familias || []).forEach((f) => expect(Object.values(cultivos).some((c) => c.familia === f)).toBe(true));
  });
});

test('todos los síntomas llevan a algún problema y salen en una zona', () => {
  SINTOMAS.forEach((s) => {
    expect(ids(null, [s.id]).length).toBeGreaterThan(0);
    expect(ZONAS.some((z) => z.id === s.zona)).toBe(true);
    expect(s.es && s.en).toBeTruthy();
  });
});

test('lo que se ve a simple vista da el problema correcto', () => {
  expect(ids('Tomate', ['vuelan'])[0]).toBe('moscaBlanca');
  expect(ids('Calabacín', ['polvoBlanco'])[0]).toBe('oidio');
  expect(ids('Tomate', ['frutoNegro'])[0]).toBe('calcio');
  expect(ids('Lechuga', ['comidas', 'baba'])[0]).toBe('caracoles');
  expect(ids('Haba', ['grupos', 'enrolladas'])[0]).toBe('pulgon');
  expect(ids('Judía verde', ['telas', 'manchas'])[0]).toBe('aranaRoja');
  expect(ids('Tomate', ['galerias'])[0]).toBe('polillaTomate');
});

test('no propone problemas de otros cultivos', () => {
  expect(ids('Lechuga', ['orugas', 'comidas'])).not.toContain('orugaCol');
  expect(ids('Col', ['orugas', 'comidas'])[0]).toBe('orugaCol');
  expect(sintomasDe('Lechuga').map((s) => s.id)).not.toContain('frutoNegro');
  expect(sintomasDe('Tomates').map((s) => s.id)).toContain('frutoNegro');
});

test('con un cultivo desconocido o sin elegir se miran todos', () => {
  expect(sintomasDe('Chayote')).toHaveLength(SINTOMAS.length);
  expect(sintomasDe(null)).toHaveLength(SINTOMAS.length);
});

test('sin marcar nada no hay resultados y como mucho salen cuatro', () => {
  expect(ids('Tomate', [])).toEqual([]);
  expect(ids('Tomate', ['mustia', 'manchas', 'amarillas'])).toHaveLength(4);
});
