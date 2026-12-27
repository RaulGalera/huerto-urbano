import { diasDelDiario } from '../src/diario';
import { ponerIdioma } from '../src/idioma';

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

afterEach(() => {
  ponerIdioma('es');
  jest.useRealTimers();
});

test('el diario no cuenta como hecho lo apuntado para mas adelante', () => {
  const fechas = (hasta) => diasDelDiario(datos, { hasta }).map((d) => d.fecha);
  expect(fechas('2028-03-05')).not.toContain('2028-05-01');
  expect(fechas('2028-05-01')).toContain('2028-05-01');
});
