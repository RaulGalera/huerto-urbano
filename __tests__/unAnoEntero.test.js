import { render, screen } from '@testing-library/react-native';
import { calcularBeneficio, euros, textoSinLitros } from '../src/calculos';
import BeneficioTemporada from '../src/componentes/BeneficioTemporada';
import FrenteAnterior, { temporadaAnterior } from '../src/componentes/FrenteAnterior';
import { cultivosDe } from '../src/cultivos';
import { diasDelDiario } from '../src/diario';
import { resumenTemporada } from '../src/estadisticas';
import { kilosPorCultivo, kilosPorMes } from '../src/graficas';
import { ponerIdioma } from '../src/idioma';
import { htmlBalance } from '../src/informe';
import { configInicial } from '../src/precios';
import { cifraKilos, verKilos } from '../src/util';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/cuenta', () => ({ useCuenta: () => ({ usuario: { nombre: 'Eva' }, esAdmin: false }) }));

const temporadas = [
  { id: 'p27', nombre: 'Primavera 2027', inicio: '2027-03-01', fin: '2027-08-31' },
  { id: 'o27', nombre: 'Otoño 2027', inicio: '2027-09-01', fin: '2028-02-29' },
  { id: 'p28', nombre: 'Primavera 2028', inicio: '2028-03-01', fin: '2028-08-31' },
];
const datos = {
  temporadas,
  parcelas: [
    { id: 'n', nombre: 'Norte', gastos: 30, gastosCada: 'unico', gastosFecha: '2027-02-20' },
    { id: 's', nombre: 'Sur', gastos: 12, gastosCada: 'unico', gastosFecha: '2027-10-05' },
  ],
  siembras: [
    { id: 'a', cultivo: 'Tomate', parcelaId: 'n', temporadaId: 'p27', fecha: '2027-05-01', cantidad: 6 },
    { id: 'b', cultivo: 'tomates', parcelaId: 'n', temporadaId: 'p27', fecha: '2027-05-01', cantidad: 2 },
    { id: 'c', cultivo: 'Lechuga', parcelaId: 's', temporadaId: 'p27', fecha: '2027-03-01', cantidad: 8 },
    { id: 'd', cultivo: 'Tomate', parcelaId: 'n', temporadaId: 'p28', fecha: '2028-05-01', cantidad: 6 },
  ],
  cosechas: [
    { id: '1', siembraId: 'a', fecha: '2027-07-20', kilos: 3 },
    { id: '2', siembraId: 'b', fecha: '2027-07-20', kilos: 1.25 },
    { id: '3', siembraId: 'c', fecha: '2027-05-10', kilos: 1.5 },
  ],
  riegos: [
    { id: 'r1', parcelaId: 'n', fecha: '2027-03-20', metodo: 'Manguera', minutos: 10 },
    { id: 'r2', parcelaId: 'n', fecha: '2027-03-28', metodo: 'Manguera', litros: '' },
  ],
  plagas: [],
  semillas: [],
  ajustes: {},
};
const suma = (lista, campo) => lista.reduce((a, x) => a + x[campo], 0);

afterEach(() => {
  ponerIdioma('es');
  jest.useRealTimers();
});

test('los kilos son los mismos en la grafica por cultivo, por mes y en el resumen', () => {
  const [primavera] = temporadas;
  const { kilos } = resumenTemporada(datos, configInicial, primavera);
  expect(kilos).toBeCloseTo(5.75);
  expect(suma(kilosPorCultivo(datos, primavera), 'valor')).toBeCloseTo(kilos);
  expect(suma(kilosPorMes(datos, primavera), 'valor')).toBeCloseTo(kilos);
});

test('Tomate y tomates son el mismo cultivo en los kilos, en la ganancia y en los filtros', () => {
  const [primavera] = temporadas;
  const nombres = (lista) => lista.map((x) => x.nombre).sort();
  expect(kilosPorCultivo(datos, primavera)[0]).toEqual({ nombre: 'Tomate', valor: 4.25 });
  expect(nombres(calcularBeneficio(datos, configInicial, primavera).porCultivo)).toEqual(
    nombres(kilosPorCultivo(datos, primavera)),
  );
  expect(cultivosDe(datos.siembras).map((x) => x.texto)).toEqual(['Lechuga', 'Tomate']);
});

test('un pago unico cuenta una sola vez, aunque sea entre temporadas o la parcela este vacia', () => {
  const gastos = temporadas.map((x) => calcularBeneficio(datos, configInicial, x).gastos);
  expect(gastos).toEqual([30, 12, 0]);
  const otono = calcularBeneficio(datos, configInicial, temporadas[1]);
  expect(otono.sinSiembras).toBe(12);
  expect(otono.beneficio).toBe(-12);
});

test('un pago unico posterior a todas las temporadas espera a la siguiente', () => {
  const tarde = { ...datos, parcelas: [{ ...datos.parcelas[0], gastosFecha: '2028-10-01' }] };
  expect(temporadas.map((x) => calcularBeneficio(tarde, configInicial, x).gastos)).toEqual([0, 0, 0]);
});

test('el dinero dice cuantos riegos no llevan litros, tambien en el PDF y en ingles', async () => {
  const [primavera] = temporadas;
  expect(calcularBeneficio(datos, configInicial, primavera).sinLitros).toBe(1);
  await render(<BeneficioTemporada datos={datos} config={configInicial} temporada={primavera} />);
  expect(screen.getByText('1 riego sin litros apuntados no cuenta.')).toBeTruthy();
  expect(htmlBalance(datos, configInicial, primavera, 'Eva', '2027-09-01')).toContain('1 riego sin litros');
  expect(textoSinLitros(0)).toBe('');
  ponerIdioma('en');
  expect(textoSinLitros(3)).toBe('3 waterings have no litres noted and do not count.');
});

test('las cosechas pequeñas no se redondean a cero', () => {
  expect(verKilos(0.04)).toBe('0,04 kg');
  expect(verKilos(0.005)).toBe('0,005 kg');
  expect(verKilos(1.25)).toBe('1,25 kg');
  expect(verKilos(0.1 + 0.2)).toBe('0,3 kg');
  expect(cifraKilos('')).toBe('0');
  ponerIdioma('en');
  expect(verKilos(1.25)).toBe('1.25 kg');
});

test('una cantidad que se redondea a cero no sale con signo menos', () => {
  expect(euros(-0.001)).toBe('0,00 EUR');
  expect(euros(-0.01)).toBe('-0,01 EUR');
});

test('el diario no cuenta como hecho lo apuntado para mas adelante', () => {
  const fechas = (hasta) => diasDelDiario(datos, { hasta }).map((d) => d.fecha);
  expect(fechas('2028-03-05')).not.toContain('2028-05-01');
  expect(fechas('2028-05-01')).toContain('2028-05-01');
});

test('cada temporada se compara con la misma epoca del año anterior', () => {
  expect(temporadaAnterior(temporadas, 'p28').id).toBe('p27');
  expect(temporadaAnterior(temporadas, 'o27').id).toBe('p27');
  expect(temporadaAnterior(temporadas, 'p27')).toBeNull();
  expect(temporadaAnterior(temporadas, 'no existe')).toBeNull();
});

test('mientras la temporada sigue en marcha no se juzga si va mejor o peor', async () => {
  jest.useFakeTimers({ now: new Date('2028-03-05T10:00:00'), doNotFake: ['setTimeout', 'setImmediate'] });
  const cosa = <FrenteAnterior datos={datos} config={configInicial} temporada={temporadas[2]} />;
  const { rerender } = await render(cosa);
  expect(screen.getByText('Frente a Primavera 2027')).toBeTruthy();
  expect(screen.getByText('Esta temporada sigue en marcha: las cifras irán cambiando.')).toBeTruthy();
  expect(screen.queryByLabelText(/peor|mejor/)).toBeNull();
  jest.setSystemTime(new Date('2028-10-01T10:00:00'));
  await rerender(<FrenteAnterior datos={datos} config={configInicial} temporada={temporadas[2]} />);
  expect(screen.queryByText(/sigue en marcha/)).toBeNull();
  expect(screen.getAllByLabelText(/peor/).length).toBeGreaterThan(0);
});
