import { compararVariedades } from '../src/compararVariedades';
import { vecinas } from '../src/consejos';
import { cultivos, diasHastaCosecha, sumarDias, tiemposPropios } from '../src/cultivos';
import { actualizarPrecios, preciosReales } from '../src/precios';

test('desde la semilla se suma el semillero y sin decirlo no cambia nada', () => {
  const tomate = { cultivo: 'Tomate', fecha: '2027-02-15' };
  expect(diasHastaCosecha(tomate)).toBe(80);
  expect(diasHastaCosecha({ ...tomate, origen: 'plantel' })).toBe(80);
  expect(diasHastaCosecha({ ...tomate, origen: 'semilla' })).toBe(130);
  expect(diasHastaCosecha({ cultivo: 'Rábano', fecha: '2027-04-01', origen: 'semilla' })).toBe(cultivos.rabano.dias);
});

test('ajo, haba y guisante sembrados en frío llegan en primavera o verano', () => {
  const llega = (cultivo, fecha) => sumarDias(fecha, diasHastaCosecha({ cultivo, fecha }));
  expect(llega('Ajo', '2026-11-15')).toBe('2027-06-13');
  expect(llega('Ajo', '2027-03-01')).toBe('2027-07-09');
  expect(llega('Haba', '2026-11-15')).toBe('2027-04-14');
  expect(llega('Guisante', '2026-11-15')).toBe('2027-03-15');
  expect(llega('Guisante', '2027-03-01')).toBe('2027-05-10');
});

test('lo aprendido de la semilla no se mezcla con lo del plantel', () => {
  const siembras = ['semilla', 'semilla', 'plantel', 'plantel'].map((origen, i) => ({
    id: 's' + i,
    cultivo: 'Tomate',
    fecha: '2026-03-01',
    origen,
  }));
  const cosechas = [140, 144, 70, 74].map((d, i) => ({ siembraId: 's' + i, fecha: sumarDias('2026-03-01', d) }));
  const tiempos = tiemposPropios({ siembras, cosechas });
  const nueva = { cultivo: 'Tomate', fecha: '2027-03-01' };
  expect(diasHastaCosecha({ ...nueva, origen: 'semilla' }, tiempos)).toBe(142);
  expect(diasHastaCosecha({ ...nueva, origen: 'plantel' }, tiempos)).toBe(72);
  expect(diasHastaCosecha(nueva, tiempos)).toBe(80);
  expect(compararVariedades({ siembras, cosechas, plagas: [] }, '2027-01-01')).toEqual([]);
});

test('una planta ya recogida no cuenta como vecina y una de la temporada pasada que sigue sí', () => {
  const datos = {
    temporadas: [
      { id: 't1', nombre: 'Invierno', inicio: '2026-09-01', fin: '2027-02-28' },
      { id: 't2', nombre: 'Verano', inicio: '2027-03-01' },
    ],
    siembras: [
      { id: 'a', cultivo: 'Patata', parcelaId: 'p1', temporadaId: 't2', fecha: '2027-03-01' },
      { id: 'b', cultivo: 'Apio', parcelaId: 'p1', temporadaId: 't1', fecha: '2027-02-10' },
      { id: 'c', cultivo: 'Pepino', parcelaId: 'p1', temporadaId: 't2', fecha: '2027-09-01' },
    ],
    cosechas: [{ id: 'c1', siembraId: 'a', fecha: '2027-06-01', kilos: 2 }],
  };
  const tomate = { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't2' };
  expect(vecinas(datos, { ...tomate, fecha: '2027-05-01' })).toEqual({
    amigas: ['Apio'],
    enemigas: ['Patata', 'Pepino'],
  });
  expect(vecinas(datos, { ...tomate, fecha: '2027-07-01' })).toEqual({ amigas: ['Apio'], enemigas: ['Pepino'] });
});

test('el precio de la lechuga va por kilo y se corrige el que estaba por unidad', () => {
  const { precio } = preciosReales.lechuga;
  expect(precio).toBeCloseTo(0.88 / 0.4);
  expect(actualizarPrecios({ lechuga: 0.88 }).lechuga).toBe(precio);
  expect(actualizarPrecios({ lechuga: 1.5 }).lechuga).toBe(precio);
  expect(actualizarPrecios({ lechuga: 3 }).lechuga).toBe(3);
});
