import {
  ajusteEpoca,
  diasParaRegar,
  idAuto,
  litrosCalculados,
  metodoHabitual,
  riegoRapido,
  litrosDe,
  riegosAutomaticos,
  sumaLitros,
} from '../src/riego';

const parcelas = [{ id: 'p1', caudal: 15, regadera: 8, goteros: 20, litrosGotero: 4 }, { id: 'p2' }];

test('calcula los litros segun el metodo', () => {
  expect(litrosCalculados({ metodo: 'Manguera', minutos: 10 }, parcelas[0])).toBe(150);
  expect(litrosCalculados({ metodo: 'Manguera', minutos: '10' }, parcelas[1])).toBe(120);
  expect(litrosCalculados({ metodo: 'Regadera', regaderas: 3 }, parcelas[0])).toBe(24);
  expect(litrosCalculados({ metodo: 'Regadera', regaderas: 3 }, parcelas[1])).toBe(30);
  expect(litrosCalculados({ metodo: 'Goteo', minutos: 30 }, parcelas[0])).toBe(40);
  expect(litrosCalculados({ metodo: 'Goteo', minutos: 30 }, parcelas[1])).toBeNull();
  expect(litrosCalculados({ metodo: 'Manguera' }, parcelas[0])).toBeNull();
});

test('los litros escritos a mano mandan', () => {
  expect(litrosDe({ parcelaId: 'p1', metodo: 'Manguera', minutos: 10, litros: 50 }, parcelas)).toBe(50);
  expect(litrosDe({ parcelaId: 'p1', metodo: 'Manguera', minutos: 10, litros: '' }, parcelas)).toBe(150);
  expect(litrosDe({ parcelaId: 'x', metodo: 'Goteo', minutos: 10 }, parcelas)).toBe(0);
  expect(
    sumaLitros(
      [
        { parcelaId: 'p1', litros: 5 },
        { parcelaId: 'p2', metodo: 'Regadera', regaderas: 1 },
      ],
      parcelas,
    ),
  ).toBe(15);
});

test('el goteo automatico rellena los dias que faltan', () => {
  const datos = {
    parcelas: [
      { id: 'p1', goteoAuto: 'si', goteoDesde: '2026-12-08', goteoMinutos: 20 },
      { id: 'p2', goteoAuto: 'no' },
    ],
    riegos: [{ id: idAuto('p1', '2026-12-08'), parcelaId: 'p1', fecha: '2026-12-08', auto: 'si' }],
  };
  const nuevos = riegosAutomaticos(datos, '2026-12-10');
  expect(nuevos.map((r) => r.fecha)).toEqual(['2026-12-09', '2026-12-10']);
  expect(nuevos[0]).toMatchObject({
    id: 'auto-p1-20261209',
    parcelaId: 'p1',
    metodo: 'Goteo',
    minutos: 20,
    auto: 'si',
  });
  expect(riegosAutomaticos({ ...datos, riegos: [...datos.riegos, ...nuevos] }, '2026-12-10')).toEqual([]);
});

test('el goteo automatico no vuelve mas de 60 dias atras', () => {
  const datos = { parcelas: [{ id: 'p1', goteoAuto: 'si', goteoDesde: '2025-01-01', goteoMinutos: 20 }], riegos: [] };
  const nuevos = riegosAutomaticos(datos, '2026-12-10');
  expect(nuevos.length).toBe(60);
  expect(nuevos[59].fecha).toBe('2026-12-10');
});

test('los dias para regar dependen del cultivo y la epoca', () => {
  const datos = {
    temporadas: [{ id: 't', inicio: '2026-01-01', fin: '2026-12-31' }],
    siembras: [
      { id: 's1', parcelaId: 'p1', temporadaId: 't', cultivo: 'Tomates', fecha: '2026-03-01' },
      { id: 's2', parcelaId: 'p1', temporadaId: 't', cultivo: 'Ajo', fecha: '2026-03-01' },
      { id: 's3', parcelaId: 'p2', temporadaId: 't', cultivo: 'Ajo', fecha: '2026-03-01' },
    ],
  };
  expect(diasParaRegar(datos, { id: 'p1' }, '2026-07-15')).toBe(1);
  expect(diasParaRegar(datos, { id: 'p1' }, '2026-05-15')).toBe(2);
  expect(diasParaRegar(datos, { id: 'p2' }, '2026-12-15')).toBe(7);
  expect(diasParaRegar(datos, { id: 'p3' }, '2026-05-15')).toBeNull();
  expect(diasParaRegar(datos, { id: 'p1' }, '2026-02-15')).toBeNull();
  expect(ajusteEpoca(9)).toBe(0);
});

test('el metodo habitual es el ultimo que se uso a mano en la parcela', () => {
  const datos = {
    riegos: [
      { parcelaId: 'p1', fecha: '2026-05-01', metodo: 'Manguera' },
      { parcelaId: 'p1', fecha: '2026-05-03', metodo: 'Regadera' },
      { parcelaId: 'p1', fecha: '2026-05-04', metodo: 'Goteo', auto: 'si' },
      { parcelaId: 'p2', fecha: '2026-05-05', metodo: 'Goteo' },
    ],
  };
  expect(metodoHabitual(datos, 'p1')).toBe('Regadera');
  expect(metodoHabitual(datos)).toBe('Goteo');
  expect(metodoHabitual(datos, 'nueva')).toBe('Manguera');
  expect(metodoHabitual({ riegos: [] })).toBe('Manguera');
  expect(riegoRapido(datos, 'p1', '2026-12-23')).toEqual({
    parcelaId: 'p1',
    fecha: '2026-12-23',
    litros: '',
    metodo: 'Regadera',
  });
});
