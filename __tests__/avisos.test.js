jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
  getAllScheduledNotificationsAsync: jest.fn(async () => [{ identifier: 'riego-viejo' }, { identifier: 'otro' }]),
  cancelScheduledNotificationAsync: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: jest.fn(),
}));

import * as N from 'expo-notifications';
import {
  planAvisos,
  planSiembra,
  programarAvisos,
  sinRegar,
  textoAviso,
  textoSiembra,
  ultimaAgua,
} from '../src/avisos';
import { fechaLocal } from '../src/util';

const datos = {
  temporadas: [{ id: 't', inicio: '2026-08-01', fin: '2026-12-31' }],
  siembras: ['a', 'b', 'c'].map((p) => ({
    id: 's' + p,
    parcelaId: p,
    temporadaId: 't',
    cultivo: 'Kiwano',
    fecha: '2026-08-15',
  })),
  parcelas: [
    { id: 'a', nombre: 'Bancal 1' },
    { id: 'b', nombre: 'Bancal 2' },
    { id: 'c', nombre: 'Maceta' },
  ],
  riegos: [
    { id: 'r1', parcelaId: 'a', fecha: '2026-09-20' },
    { id: 'r2', parcelaId: 'a', fecha: '2026-09-24' },
    { id: 'r3', parcelaId: 'b', fecha: '2026-09-25' },
  ],
};

beforeEach(() => jest.clearAllMocks());

test('sinRegar usa el ultimo riego hasta esa fecha', () => {
  const lista = sinRegar(datos, '2026-09-27');
  expect(lista.map((a) => [a.parcela.id, a.dias])).toEqual([
    ['a', 3],
    ['c', null],
  ]);
  expect(sinRegar(datos, '2026-09-22').map((a) => a.parcela.id)).toEqual(['b', 'c']);
});

test('textoAviso con una y varias parcelas', () => {
  const una = textoAviso([{ parcela: { nombre: 'Bancal 1' }, dias: 4 }]);
  expect(una.titulo).toBe('Toca regar: Bancal 1');
  expect(una.cuerpo).toBe('Bancal 1 (4 días sin riego)');
  expect(textoAviso([{ parcela: { nombre: 'Bancal 1' }, dias: 1 }]).cuerpo).toBe('Bancal 1 (1 día sin riego)');
  const varias = textoAviso(sinRegar(datos, '2026-09-27'));
  expect(varias.titulo).toBe('Toca regar: 2 parcelas');
  expect(varias.cuerpo).toBe('Bancal 1 (3 días sin riego), Maceta (nunca regada)');
});

test('planAvisos programa a las 9 de los proximos dias', () => {
  const ahora = new Date(2026, 8, 26, 10, 0, 0);
  const plan = planAvisos({ ...datos, parcelas: datos.parcelas.slice(0, 2) }, ahora);
  expect(plan[0].id).toBe('riego-2026-09-27');
  expect(plan[0].fecha.getHours()).toBe(9);
  expect(plan[0].titulo).toBe('Toca regar: Bancal 1');
  expect(plan[1].titulo).toBe('Toca regar: 2 parcelas');
  expect(plan.length).toBe(7);
  expect(fechaLocal(plan[6].fecha)).toBe('2026-10-03');
});

test('planAvisos incluye hoy si aun no son las 9', () => {
  const plan = planAvisos(datos, new Date(2026, 8, 26, 8, 0, 0));
  expect(plan[0].id).toBe('riego-2026-09-26');
});

test('programarAvisos cancela los anteriores y programa los nuevos', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 17, 10, 0, 0), doNotFake: ['nextTick', 'setImmediate'] });
  const total = await programarAvisos(datos, true);
  jest.useRealTimers();
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledWith('riego-viejo');
  expect(total).toBe(8);
  expect(N.scheduleNotificationAsync).toHaveBeenCalledTimes(8);
  expect(N.scheduleNotificationAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({ identifier: 'siembra-2027-01' }),
  );
});

test('planSiembra avisa el dia 1 a las 9 de los cultivos que empiezan', () => {
  const plan = planSiembra({ siembras: [] }, new Date(2026, 0, 20, 12, 0, 0));
  expect(plan).toHaveLength(1);
  expect(plan[0].id).toBe('siembra-2026-02');
  expect(plan[0].fecha).toEqual(new Date(2026, 1, 1, 9, 0, 0));
  expect(plan[0].titulo).toBe('Empieza la época de sembrar');
  expect(plan[0].cuerpo).toBe('Ya puedes sembrar: acelga, col, espinaca y 8 más.');
});

test('planSiembra incluye el dia 1 de este mes si aun no son las 9 y salta meses sin cultivos nuevos', () => {
  expect(planSiembra({ siembras: [] }, new Date(2026, 3, 1, 8, 0, 0)).map((p) => p.id)).toEqual([
    'siembra-2026-04',
    'siembra-2026-05',
  ]);
  expect(planSiembra({ siembras: [] }, new Date(2026, 10, 10, 8, 0, 0))).toEqual([]);
});

test('textoSiembra pone tildes y resume si hay muchos', () => {
  expect(textoSiembra(['calabacin', 'melon'])).toBe('calabacín, melón');
  expect(textoSiembra(['a', 'b', 'c', 'd'])).toBe('a, b, c y 1 más');
});

test('programarAvisos desactivado solo cancela', async () => {
  const total = await programarAvisos(datos, false);
  expect(total).toBe(0);
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledWith('riego-viejo');
  expect(N.scheduleNotificationAsync).not.toHaveBeenCalled();
});

test('la lluvia cuenta como riego solo en parcelas al aire libre', () => {
  const conLluvia = {
    temporadas: datos.temporadas,
    siembras: datos.siembras,
    parcelas: [
      { id: 'a', nombre: 'Bancal 1' },
      { id: 'b', nombre: 'Invernadero', aireLibre: 'no' },
    ],
    riegos: [{ id: 'r1', parcelaId: 'b', fecha: '2026-09-20' }],
    ajustes: { lluvias: { '2026-09-24': 8, '2026-09-25': 2 } },
  };
  expect(ultimaAgua(conLluvia, conLluvia.parcelas[0], '2026-09-26')).toEqual({
    fecha: '2026-09-24',
    lluvia: true,
    mm: 8,
    dias: 2,
  });
  expect(ultimaAgua(conLluvia, conLluvia.parcelas[1], '2026-09-26')).toEqual({
    fecha: '2026-09-20',
    lluvia: false,
    dias: 6,
  });
  expect(sinRegar(conLluvia, '2026-09-26').map((a) => a.parcela.id)).toEqual(['b']);
});

test('sinRegar no avisa de parcelas sin cultivos ni con goteo automatico', () => {
  const otros = {
    ...datos,
    parcelas: [
      ...datos.parcelas,
      { id: 'd', nombre: 'Vacia' },
      { id: 'e', nombre: 'Goteo', goteoAuto: 'si', goteoDesde: '2026-09-01', goteoMinutos: 20 },
    ],
  };
  otros.siembras = [
    ...datos.siembras,
    { id: 'se', parcelaId: 'e', temporadaId: 't', cultivo: 'Kiwano', fecha: '2026-08-15' },
  ];
  expect(sinRegar(otros, '2026-09-27').map((a) => a.parcela.id)).toEqual(['a', 'c']);
});

test('con varios cambios seguidos solo quedan los avisos del ultimo', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 17, 10, 0, 0), doNotFake: ['nextTick', 'setImmediate'] });
  const puestos = new Map();
  N.getAllScheduledNotificationsAsync.mockImplementation(async () =>
    [...puestos].map(([identifier]) => ({ identifier })),
  );
  N.cancelScheduledNotificationAsync.mockImplementation(async (id) => puestos.delete(id));
  N.scheduleNotificationAsync.mockImplementation(async (a) => {
    await new Promise((listo) => setImmediate(listo));
    puestos.set(a.identifier, a.content.title);
  });
  const uno = programarAvisos(datos, true);
  await new Promise((listo) => setImmediate(listo));
  const dos = programarAvisos(datos, true);
  const tres = programarAvisos(datos, false);
  await Promise.all([uno, dos, tres]);
  jest.useRealTimers();
  expect(puestos.size).toBe(0);
});

test('un fallo al poner los avisos no estropea los siguientes', async () => {
  N.getAllScheduledNotificationsAsync.mockImplementationOnce(async () => {
    throw new Error('fallo');
  });
  await expect(programarAvisos(datos, true)).rejects.toThrow('fallo');
  await expect(programarAvisos(datos, false)).resolves.toBe(0);
});
