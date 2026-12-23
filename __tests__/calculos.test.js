import { calcularBeneficio, euros, gastosEnTemporada } from '../src/calculos';

const temporada = { id: 't1', nombre: 'Primavera', inicio: '2026-03-01', fin: '2026-08-31' };

function datosBase() {
  return {
    temporadas: [temporada],
    parcelas: [
      { id: 'p1', nombre: 'Bancal 1', gastos: 10 },
      { id: 'p2', nombre: 'Bancal 2', gastos: 5 },
      { id: 'p3', nombre: 'Sin usar', gastos: 100 },
    ],
    siembras: [
      { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-03-10' },
      { id: 's2', cultivo: 'Lechugas', parcelaId: 'p2', temporadaId: 't1', fecha: '2026-03-15' },
    ],
    riegos: [
      { id: 'r1', parcelaId: 'p1', fecha: '2026-04-01', litros: 500 },
      { id: 'r2', parcelaId: 'p2', fecha: '2026-04-02', litros: 500 },
      { id: 'r3', parcelaId: 'p1', fecha: '2025-12-01', litros: 9999 },
    ],
    cosechas: [
      { id: 'c1', siembraId: 's1', fecha: '2026-06-01', kilos: 10 },
      { id: 'c2', siembraId: 's2', fecha: '2026-05-01', kilos: 4 },
    ],
  };
}

const config = { precioAgua: 2, impuestos: 0, precios: { tomate: 2, lechuga: 1.5 } };

test('calcula ingresos, agua, gastos y beneficio de la temporada', () => {
  const r = calcularBeneficio(datosBase(), config, temporada);
  expect(r.ingresos).toBeCloseTo(26);
  expect(r.litros).toBe(1000);
  expect(r.agua).toBeCloseTo(2);
  expect(r.gastos).toBe(15);
  expect(r.beneficio).toBeCloseTo(9);
});

test('no cuenta riegos fuera de la temporada ni parcelas sin uso', () => {
  const r = calcularBeneficio(datosBase(), config, temporada);
  expect(r.porParcela.map((x) => x.parcela.id)).toEqual(['p1', 'p2']);
});

test('reparte el beneficio por parcela', () => {
  const r = calcularBeneficio(datosBase(), config, temporada);
  const p1 = r.porParcela.find((x) => x.parcela.id === 'p1');
  expect(p1.ingresos).toBeCloseTo(20);
  expect(p1.agua).toBeCloseTo(1);
  expect(p1.beneficio).toBeCloseTo(9);
});

test('sin destino la cosecha es consumo propio y no paga impuestos', () => {
  const r = calcularBeneficio(datosBase(), { ...config, impuestos: 20 }, temporada);
  expect(r.ahorro).toBeCloseTo(26);
  expect(r.ventas).toBe(0);
  expect(r.impuestos).toBe(0);
});

test('las ventas usan su precio y pagan impuestos por su parte de costes', () => {
  const datos = datosBase();
  datos.cosechas[0] = { ...datos.cosechas[0], destino: 'venta', precioVenta: 3 };
  const r = calcularBeneficio(datos, { ...config, impuestos: 20 }, temporada);
  expect(r.ventas).toBeCloseTo(30);
  expect(r.ahorro).toBeCloseTo(6);
  expect(r.impuestos).toBeCloseTo(((30 - 11) * 20) / 100);
});

test('venta sin precio usa el de mercado', () => {
  const datos = datosBase();
  datos.cosechas[0] = { ...datos.cosechas[0], destino: 'venta' };
  expect(calcularBeneficio(datos, config, temporada).ventas).toBeCloseTo(20);
});

test('reparte los gastos segun cada cuanto se pagan', () => {
  const tem = { inicio: '2026-01-01', fin: '2026-03-31' };
  expect(gastosEnTemporada({ gastos: 50 }, tem)).toBe(50);
  expect(gastosEnTemporada({ gastos: 365, gastosCada: 'anio' }, tem)).toBeCloseTo(90);
  expect(gastosEnTemporada({ gastos: 10, gastosCada: 'mes' }, tem)).toBeCloseTo((10 * 90 * 12) / 365);
  expect(gastosEnTemporada({ gastos: 80, gastosCada: 'unico', gastosFecha: '2026-02-10' }, tem)).toBe(80);
  expect(gastosEnTemporada({ gastos: 80, gastosCada: 'unico', gastosFecha: '2026-05-10' }, tem)).toBe(0);
  expect(gastosEnTemporada({}, tem)).toBe(0);
});

test('aplica impuestos solo si hay beneficio', () => {
  const conImpuestos = { ...config, impuestos: 20 };
  const vende = (d) => ({ ...d, cosechas: d.cosechas.map((c) => ({ ...c, destino: 'venta' })) });
  expect(calcularBeneficio(vende(datosBase()), conImpuestos, temporada).impuestos).toBeCloseTo(1.8);
  const caro = { ...conImpuestos, precios: { tomate: 0.1, lechuga: 0.1 } };
  const r = calcularBeneficio(vende(datosBase()), caro, temporada);
  expect(r.impuestos).toBe(0);
  expect(r.beneficio).toBeLessThan(0);
});

test('avisa de cultivos sin precio', () => {
  const datos = datosBase();
  datos.siembras[1].cultivo = 'Kiwano';
  const r = calcularBeneficio(datos, config, temporada);
  expect(r.sinPrecio).toEqual(['Kiwano']);
  expect(r.ingresos).toBeCloseTo(20);
});

test('sin temporada devuelve todo a cero', () => {
  expect(calcularBeneficio(datosBase(), config, null).beneficio).toBe(0);
});

test('formatea euros con coma', () => {
  expect(euros(12.5)).toBe('12,50 EUR');
  expect(euros(-3)).toBe('-3,00 EUR');
});

test('cada parcela puede tener su porcentaje de impuestos', () => {
  const datos = datosBase();
  datos.cosechas = datos.cosechas.map((c) => ({ ...c, destino: 'venta' }));
  datos.cosechas[1].kilos = 20;
  datos.parcelas[0].impuestos = 0;
  datos.parcelas[1].impuestos = 10;
  const r = calcularBeneficio(datos, { ...config, impuestos: 20 }, temporada);
  expect(r.porParcela[0].impuestos).toBe(0);
  expect(r.porParcela[1].impuestos).toBeCloseTo(((30 - 6) * 10) / 100);
  expect(r.impuestos).toBeCloseTo(2.4);
  expect(r.beneficio).toBeCloseTo(50 - 2 - 15 - 2.4);
});

describe('ganancia por cultivo', () => {
  const sumaCultivos = (r) => r.porCultivo.reduce((a, x) => a + x.beneficio, 0) - r.sinSiembras;

  function compartida() {
    const datos = datosBase();
    datos.siembras[1].parcelaId = 'p1';
    datos.riegos = [{ id: 'r1', parcelaId: 'p1', fecha: '2026-04-01', litros: 1000 }];
    return datos;
  }

  test('divide el agua y los gastos entre las siembras de la parcela', () => {
    const r = calcularBeneficio(compartida(), config, temporada);
    expect(r.porCultivo.map((x) => x.nombre)).toEqual(['Tomate', 'Lechugas']);
    expect(r.porCultivo[0].beneficio).toBeCloseTo(20 - 6);
    expect(r.porCultivo[1].beneficio).toBeCloseTo(6 - 6);
    expect(sumaCultivos(r)).toBeCloseTo(r.beneficio);
  });

  test('los impuestos solo los paga el cultivo que se vende', () => {
    const datos = compartida();
    datos.cosechas[0].destino = 'venta';
    const r = calcularBeneficio(datos, { ...config, impuestos: 20 }, temporada);
    expect(r.impuestos).toBeGreaterThan(0);
    expect(r.porCultivo.find((x) => x.clave === 'tomate').impuestos).toBeCloseTo(r.impuestos);
    expect(r.porCultivo.find((x) => x.clave === 'lechugas').impuestos).toBe(0);
    expect(sumaCultivos(r)).toBeCloseTo(r.beneficio);
  });

  test('junta el mismo cultivo de varias parcelas', () => {
    const datos = datosBase();
    datos.siembras[1].cultivo = ' tomate ';
    const r = calcularBeneficio(datos, config, temporada);
    expect(r.porCultivo).toHaveLength(1);
    expect(r.porCultivo[0].beneficio).toBeCloseTo(r.beneficio);
  });

  test('un cultivo sin cosecha sale en negativo por sus costes', () => {
    const datos = datosBase();
    datos.cosechas = [datos.cosechas[0]];
    const r = calcularBeneficio(datos, config, temporada);
    expect(r.porCultivo[1]).toMatchObject({ nombre: 'Lechugas', ingresos: 0 });
    expect(r.porCultivo[1].beneficio).toBeCloseTo(-6);
  });

  test('una parcela regada sin siembras va aparte', () => {
    const datos = datosBase();
    datos.riegos.push({ id: 'r4', parcelaId: 'p3', fecha: '2026-04-03', litros: 500 });
    const r = calcularBeneficio(datos, config, temporada);
    expect(r.sinSiembras).toBeCloseTo(101);
    expect(sumaCultivos(r)).toBeCloseTo(r.beneficio);
  });
});
