import { errorTexto, pareceCodigo } from '../src/seguro';

test('detecta codigo y simbolos peligrosos', () => {
  [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    'javascript:alert(1)',
    'x onclick= y',
    '${a}',
    '`ls`',
    '$(id)',
    '=SUMA(A1)',
    '@cmd',
    "a'; drop table x",
    "' or 1=1",
    'a\u0007b',
    'c:\\windows',
  ].forEach((m) => expect(pareceCodigo(m)).toBe(true));
});

test('deja pasar textos normales', () => {
  [
    '',
    'Bancal 1',
    'Regué 5 L; mañana más',
    '¿Plaga? ¡Sí! 50% + abono',
    "José O'Neill",
    'Ana & Luis: "ok"',
    'Línea 1\nLínea 2',
    'Tomate - cherry (rojo)',
  ].forEach((m) => expect(pareceCodigo(m)).toBe(false));
  expect(pareceCodigo(null)).toBe(false);
});

test('el aviso dice que campo esta mal', () => {
  expect(errorTexto('Notas', '<b>')).toContain('Notas');
  expect(errorTexto('Notas', 'bien')).toBeNull();
});
