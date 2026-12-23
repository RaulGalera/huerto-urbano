import {
  calcularCultivo,
  calcularPlan,
  cultivosParaCalcular,
  espacioDelHuerto,
  espacioDeParcela,
  MAX_PLANTAS,
  metrosPorPlanta,
  plantasPara,
  RENDIMIENTO,
} from '../src/cantidades';
import { cultivos } from '../src/cultivos';
import { FICHAS } from '../src/guia';

const base = { parcelas: [], siembras: [], cosechas: [], ajustes: {} };

test('todos los cultivos de la tabla están en el catálogo y en la guía', () => {
  Object.entries(RENDIMIENTO).forEach(([clave, r]) => {
    expect(cultivos[clave]).toBeTruthy();
    expect(FICHAS[clave]).toBeTruthy();
    expect(r.plantas).toBeGreaterThan(0);
    expect(r.kilos).toBeGreaterThan(0);
  });
});

test('las plantas suben con las personas y tienen un tope', () => {
  expect(plantasPara('tomate', 1)).toBe(3);
  expect(plantasPara('tomate', 4)).toBe(12);
  expect(plantasPara('zanahoria', 100)).toBe(MAX_PLANTAS);
});

test('el sitio cuenta la distancia entre plantas y deja 25 cm entre filas', () => {
  expect(metrosPorPlanta('tomate')).toBeCloseTo(0.25);
  expect(metrosPorPlanta('zanahoria')).toBeCloseTo(0.0125);
  expect(calcularCultivo('tomate', 4)).toEqual({ clave: 'tomate', plantas: 4, metros: 1, kilos: 4.5 });
});

test('el plan suma lo elegido y respeta los cambios a mano', () => {
  const plan = calcularPlan(['tomate', 'zanahoria'], 2);
  expect(plan.filas.map((f) => f.plantas)).toEqual([6, 60]);
  expect(plan.metros).toBeCloseTo(1.5 + 0.75);
  expect(plan.kilos).toBeCloseTo(6.75 + 1.875);
  const cambiado = calcularPlan(['tomate'], 2, { tomate: 0 });
  expect(cambiado.filas[0].plantas).toBe(0);
  expect(calcularPlan([], 3)).toEqual({ filas: [], metros: 0, kilos: 0 });
});

test('el espacio libre descuenta lo que sigue creciendo', () => {
  const datos = {
    ...base,
    parcelas: [{ id: 'p1', metros: 4 }, { id: 'p2', metros: '2,5' }, { id: 'p3' }],
    siembras: [
      { id: 's1', cultivo: 'Tomate', cantidad: 8, fecha: '2027-04-01' },
      { id: 's2', cultivo: 'Tomate', cantidad: 8, fecha: '2027-03-01' },
      { id: 's3', cultivo: 'Tomate', cantidad: '', fecha: '2027-04-01' },
      { id: 's4', cultivo: 'Planta rara', cantidad: 50, fecha: '2027-04-01' },
      { id: 's5', cultivo: 'Tomate', cantidad: 8, fecha: '2027-06-01' },
      { id: 's6', cultivo: 'Lechuga', cantidad: 10, fecha: '2026-04-01' },
    ],
    cosechas: [{ id: 'c1', siembraId: 's2', fecha: '2027-03-25', kilos: 2 }],
  };
  const r = espacioDelHuerto(datos, '2027-05-01');
  expect(r.total).toBeCloseTo(6.5);
  expect(r.ocupado).toBeCloseTo(2);
  expect(r.libre).toBeCloseTo(4.5);
});

test('una planta que sigue dando cosecha ocupa su sitio', () => {
  const datos = {
    ...base,
    parcelas: [{ id: 'p1', metros: 6 }],
    siembras: [{ id: 's1', cultivo: 'Tomate', cantidad: 8, fecha: '2027-03-01' }],
    cosechas: [
      { id: 'c1', siembraId: 's1', fecha: '2027-06-10', kilos: 2 },
      { id: 'c2', siembraId: 's1', fecha: '2027-05-10', kilos: 2 },
    ],
  };
  expect(espacioDelHuerto(datos, '2027-07-01').ocupado).toBeCloseTo(2);
  expect(espacioDelHuerto(datos, '2027-08-01').ocupado).toBe(0);
});

test('un huerto lleno no da espacio negativo', () => {
  const datos = {
    ...base,
    parcelas: [{ id: 'p1', metros: 1 }],
    siembras: [{ id: 's1', cultivo: 'Calabaza', cantidad: 5, fecha: '2027-04-01' }],
  };
  expect(espacioDelHuerto(datos, '2027-05-01')).toEqual({ total: 1, ocupado: 1, libre: 0 });
});

test('se pueden ver solo los que se siembran ahora', () => {
  const todos = cultivosParaCalcular(base, '2027-04-10', false);
  const ahora = cultivosParaCalcular(base, '2027-04-10', true).map((x) => x.clave);
  expect(todos).toHaveLength(Object.keys(RENDIMIENTO).length);
  expect(ahora).toContain('tomate');
  expect(ahora).not.toContain('ajo');
});

test('el sitio de una parcela solo cuenta lo suyo y sin metros no se sabe', () => {
  const datos = {
    ...base,
    parcelas: [{ id: 'p1', metros: 3 }, { id: 'p2', metros: '2,5' }, { id: 'p3' }],
    siembras: [{ id: 's1', parcelaId: 'p1', cultivo: 'Tomate', cantidad: 4, fecha: '2027-04-01' }],
  };
  const [p1, p2, p3] = datos.parcelas.map((p) => espacioDeParcela(datos, p, '2027-05-01'));
  expect(p1.libre).toBeCloseTo(2);
  expect(p2).toEqual({ total: 2.5, ocupado: 0, libre: 2.5 });
  expect(p3).toBeNull();
});
