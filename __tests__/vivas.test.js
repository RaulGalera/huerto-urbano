import { sinRegar } from '../src/avisos';
import { porCosechar, siembrasVivas, vivasDeAntes } from '../src/vivas';

const temporadas = [
  { id: 'verano', inicio: '2026-03-01', fin: '2026-08-31' },
  { id: 'otono', inicio: '2026-09-01', fin: '2027-02-28' },
];
const siembra = (id, cultivo, fecha, temporadaId = 'verano') => ({ id, cultivo, fecha, temporadaId, parcelaId: 'p1' });
const cosecha = (siembraId, fecha) => ({ id: 'c' + siembraId + fecha, siembraId, fecha, kilos: 1 });
const ids = (lista) => lista.map((s) => s.id);

function con(siembras, cosechas = [], cuales = temporadas) {
  return { parcelas: [{ id: 'p1', nombre: 'Bancal' }], temporadas: cuales, siembras, cosechas, riegos: [], plagas: [] };
}

test('una planta de la temporada anterior sigue viva hasta 45 dias despues de su fecha de cosecha', () => {
  const datos = con([siembra('t', 'Tomate', '2026-06-20')]);
  expect(ids(siembrasVivas(datos, '2026-09-05'))).toEqual(['t']);
  expect(ids(siembrasVivas(datos, '2026-10-23'))).toEqual(['t']);
  expect(siembrasVivas(datos, '2026-10-24')).toEqual([]);
});

test('si se ha cosechado hace poco sigue viva y a las dos semanas deja de contar', () => {
  const datos = con([siembra('t', 'Tomate', '2026-03-20')], [cosecha('t', '2026-08-01'), cosecha('t', '2026-08-28')]);
  expect(ids(siembrasVivas(datos, '2026-09-11'))).toEqual(['t']);
  expect(siembrasVivas(datos, '2026-09-12')).toEqual([]);
});

test('las de la temporada actual cuentan mientras no se hayan recogido', () => {
  const datos = con([siembra('r', 'Rábano', '2026-03-10')]);
  expect(ids(siembrasVivas(datos, '2026-08-31'))).toEqual(['r']);
});

test('lo que se recoge de una vez deja de contar dos semanas despues, y no pide agua', () => {
  const datos = con([siembra('r', 'Rábano', '2026-03-10')], [cosecha('r', '2026-04-10')]);
  expect(ids(siembrasVivas(datos, '2026-04-24'))).toEqual(['r']);
  expect(siembrasVivas(datos, '2026-04-25')).toEqual([]);
  expect(sinRegar(datos, '2026-07-01')).toEqual([]);
});

test('lo que da varias veces y lo que no esta en la guia cuentan toda la temporada', () => {
  const datos = con(
    [siembra('t', 'tomates', '2026-04-10'), siembra('x', 'Planta rara', '2026-04-10')],
    [cosecha('t', '2026-07-01'), cosecha('x', '2026-06-01')],
  );
  expect(ids(siembrasVivas(datos, '2026-08-31'))).toEqual(['t', 'x']);
});

test('lo apuntado para mas adelante todavia no esta plantado', () => {
  const datos = con([siembra('t', 'Tomate', '2026-05-01')]);
  expect(siembrasVivas(datos, '2026-04-30')).toEqual([]);
  expect(ids(siembrasVivas(datos, '2026-05-01'))).toEqual(['t']);
});

test('un cultivo que no esta en la guia cuenta cuatro meses', () => {
  const datos = con([siembra('x', 'Planta rara', '2026-08-01')]);
  expect(ids(siembrasVivas(datos, '2026-11-29'))).toEqual(['x']);
  expect(siembrasVivas(datos, '2026-11-30')).toEqual([]);
});

test('una siembra futura de otra temporada todavia no cuenta', () => {
  expect(siembrasVivas(con([siembra('a', 'Ajo', '2026-11-01', 'otono')]), '2026-08-01')).toEqual([]);
});

test('vivasDeAntes deja fuera las de la temporada actual', () => {
  const datos = con([siembra('t', 'Tomate', '2026-06-20'), siembra('e', 'Espinaca', '2026-09-02', 'otono')]);
  expect(ids(siembrasVivas(datos, '2026-09-05'))).toEqual(['t', 'e']);
  expect(ids(vivasDeAntes(datos, '2026-09-05'))).toEqual(['t']);
});

test('al acabar la temporada se sigue avisando de regar', () => {
  const datos = con([siembra('t', 'Tomate', '2026-06-20')], [], temporadas.slice(0, 1));
  expect(sinRegar(datos, '2026-09-05').map((a) => a.parcela.id)).toEqual(['p1']);
});

test('para cosechar salen antes las listas, luego las que siguen dando y al final las que ya acabaron', () => {
  const siembras = [
    siembra('verde', 'Tomate', '2026-06-15'),
    siembra('casi', 'Zanahoria', '2026-05-10'),
    siembra('dando', 'Calabacín', '2026-04-01'),
    siembra('cogida', 'Cebolla', '2026-03-01'),
    siembra('lista', 'Pepino', '2026-04-10'),
  ];
  const cosechas = [cosecha('dando', '2026-06-18'), cosecha('cogida', '2026-06-18')];
  const orden = porCosechar(con(siembras, cosechas), '2026-06-20').map((x) => x.siembra.id);
  expect(orden).toEqual(['lista', 'dando', 'casi', 'verde', 'cogida']);
});

test('una tomatera deja de salir como que sigue dando a las dos semanas de la ultima cosecha', () => {
  const datos = con([siembra('t', 'Tomate', '2026-04-01')], [cosecha('t', '2026-06-20')]);
  expect(porCosechar(datos, '2026-07-04')[0].puesto).toBe(1);
  expect(porCosechar(datos, '2026-07-05')[0].puesto).toBe(3);
});
