import { calcularBeneficio, gastosEnTemporada } from '../src/calculos';
import { enTemporada, finDe, temporadaActual } from '../src/util';
import { aguaPorMes } from '../src/graficas';

const abierta = { id: 't', inicio: '2026-10-01' };
const cerrada = { id: 't', inicio: '2026-10-01', fin: '2026-12-31' };

test('una temporada sin fin incluye todo lo que va desde el inicio', () => {
  expect(enTemporada('2026-11-15', abierta)).toBe(true);
  expect(enTemporada('2026-09-30', abierta)).toBe(false);
  expect(enTemporada('2027-01-01', cerrada)).toBe(false);
  expect(enTemporada(undefined, abierta)).toBe(false);
  expect(temporadaActual([abierta], '2026-12-17')).toBe(abierta);
});

test('el fin de una temporada abierta es hoy', () => {
  expect(finDe(abierta, '2026-12-17')).toBe('2026-12-17');
  expect(finDe(cerrada, '2026-12-17')).toBe('2026-12-31');
  expect(finDe(abierta, '2026-09-01')).toBe('2026-10-01');
});

test('los gastos por mes cuentan en una temporada sin fin', () => {
  expect(gastosEnTemporada({ gastos: '10', gastosCada: 'mes' }, abierta)).toBeGreaterThan(0);
  expect(gastosEnTemporada({ gastos: '50', gastosCada: 'unico', gastosFecha: '2026-11-01' }, abierta)).toBe(50);
});

test('los riegos cuentan en el beneficio de una temporada sin fin', () => {
  const datos = {
    parcelas: [{ id: 'p', nombre: 'P', caudal: '12' }],
    siembras: [],
    cosechas: [],
    temporadas: [abierta],
    riegos: [{ id: 'r', parcelaId: 'p', fecha: '2026-11-01', metodo: 'Manguera', minutos: '20' }],
  };
  const c = calcularBeneficio(datos, { precioAgua: 2 }, abierta);
  expect(c.litros).toBeGreaterThan(0);
  expect(c.agua).toBeGreaterThan(0);
  expect(aguaPorMes(datos, abierta).some((m) => m.valor > 0)).toBe(true);
});
