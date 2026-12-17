import {
  empiezaSiembra,
  estadoSiembra,
  fechaCosecha,
  infoCultivo,
  paraSembrar,
  recordatorioSiembra,
} from '../src/cultivos';

test('calcula la fecha de cosecha estimada', () => {
  expect(infoCultivo('Tomates').dias).toBe(80);
  expect(fechaCosecha({ cultivo: 'Rábano', fecha: '2026-01-01' })).toBe('2026-01-31');
  expect(fechaCosecha({ cultivo: 'Kiwano', fecha: '2026-01-01' })).toBeNull();
});

test('marca la siembra como lista solo si no se ha cosechado', () => {
  const s = { id: 's1', cultivo: 'Rábano', fecha: '2026-01-01' };
  expect(estadoSiembra(s, [], '2026-01-20')).toMatchObject({ faltan: 11, lista: false });
  expect(estadoSiembra(s, [], '2026-02-05').lista).toBe(true);
  expect(estadoSiembra(s, [{ siembraId: 's1' }], '2026-02-05').lista).toBe(false);
});

test('dice que se puede sembrar cada mes', () => {
  expect(paraSembrar(11)).toContain('ajo');
  expect(paraSembrar(7)).not.toContain('tomate');
});

test('sabe que cultivos empiezan su epoca de siembra cada mes', () => {
  expect(empiezaSiembra(3)).toContain('calabacin');
  expect(empiezaSiembra(3)).not.toContain('tomate');
  expect(empiezaSiembra(2)).toContain('tomate');
  expect(empiezaSiembra(10)).toEqual(['ajo', 'guisante', 'haba']);
  expect(empiezaSiembra(12)).toEqual([]);
  expect(empiezaSiembra(1)).toContain('lechuga');
});

test('el recordatorio quita lo ya sembrado este mes y pone primero lo que sueles sembrar', () => {
  const datos = {
    siembras: [
      { cultivo: 'Haba', fecha: '2026-10-03' },
      { cultivo: 'Ajos', fecha: '2025-10-10' },
      { cultivo: 'Guisantes', fecha: '2026-09-28' },
    ],
  };
  expect(recordatorioSiembra(datos, '2026-10-15')).toEqual(['ajo', 'guisante']);
  expect(recordatorioSiembra(datos, '2026-10-02')).toEqual(['ajo', 'guisante', 'haba']);
  expect(recordatorioSiembra({ siembras: [{ cultivo: 'Guisante', fecha: '2025-01-01' }] }, '2026-10-01')).toEqual([
    'guisante',
    'ajo',
    'haba',
  ]);
});
