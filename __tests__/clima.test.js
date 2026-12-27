import { renderHook, waitFor } from '@testing-library/react-native';
import { calcularClima, epocaSiembra, mesesEnZona, obtenerClima, puedeHelar, ZONAS, zonaDe } from '../src/clima';
import { cultivos, empiezaSiembra, paraSembrar, recordatorioSiembra, ultimosDias } from '../src/cultivos';
import { useClima } from '../src/useClima';
import { paraSembrarAhora } from '../src/sugerencias';

const burgos = { latitud: 42.34, longitud: -3.7 };
const fria = zonaDe({ zona: 'fria' });
const templada = zonaDe({});
const calida = zonaDe({ zona: 'calida' });

function diario(desde, hasta, minimaDe) {
  const r = { time: [], temperature_2m_min: [], temperature_2m_max: [] };
  for (let d = new Date(desde + 'T00:00:00Z'); d <= new Date(hasta + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
    const f = d.toISOString().slice(0, 10);
    const minima = minimaDe(f);
    r.time.push(f);
    r.temperature_2m_min.push(minima);
    r.temperature_2m_max.push(minima === null ? null : minima + 10);
  }
  return r;
}

test('sin ciudad se queda como hasta ahora', () => {
  expect(templada).toMatchObject({ zona: 'templada', origen: 'defecto', sur: false });
  Object.values(cultivos).forEach((c) => expect(mesesEnZona(c, templada)).toEqual([...c.meses].sort((a, b) => a - b)));
});

test('en clima frio se siembra mas tarde en primavera y antes en otono', () => {
  expect(mesesEnZona(cultivos.tomate, fria)).toEqual([3, 4, 5]);
  expect(mesesEnZona(cultivos.espinaca, fria)).toEqual([3, 8, 9, 10]);
  expect(mesesEnZona(cultivos.ajo, fria)).toEqual([2, 3, 10, 11]);
  expect(paraSembrar(2, fria)).not.toContain('tomate');
});

test('en clima calido se adelanta la primavera y se alarga el otono', () => {
  expect(mesesEnZona(cultivos.tomate, calida)).toEqual([1, 2, 3, 4, 5]);
  expect(mesesEnZona(cultivos.haba, calida)).toEqual([1, 10, 11, 12]);
  expect(empiezaSiembra(1, calida)).toContain('tomate');
});

test('cada cultivo tiene meses validos en cualquier clima', () => {
  Object.values(cultivos).forEach((c) =>
    ZONAS.forEach((zona) =>
      [false, true].forEach((sur) => {
        const meses = mesesEnZona(c, { zona, sur });
        expect(meses.length).toBeGreaterThan(0);
        expect(new Set(meses).size).toBe(meses.length);
        expect(meses.every((m) => m >= 1 && m <= 12)).toBe(true);
      }),
    ),
  );
});

test('en el hemisferio sur va seis meses cambiado', () => {
  const sur = zonaDe({ ciudad: { latitud: -34.6, longitud: -58.4 } });
  expect(sur.sur).toBe(true);
  expect(mesesEnZona(cultivos.tomate, sur)).toEqual([8, 9, 10, 11]);
});

test('dice hasta que dia se puede sembrar', () => {
  expect(epocaSiembra(cultivos.tomate, '2026-03-10', templada)).toMatchObject({ enEpoca: true, hasta: '2026-05-31' });
  expect(epocaSiembra(cultivos.ajo, '2026-12-22', templada).hasta).toBe('2027-01-31');
  expect(epocaSiembra(cultivos.guisante, '2027-12-05', templada).hasta).toBe('2028-02-29');
  expect(epocaSiembra(cultivos.tomate, '2026-12-22', templada)).toMatchObject({ enEpoca: false, hasta: null });
  expect(epocaSiembra(cultivos.rabano, '2026-12-22', calida)).toMatchObject({ enEpoca: true, todoElAnio: true });
});

test('la primera helada adelanta el ultimo dia de lo que no aguanta el frio', () => {
  const corta = { ...fria, primera: '08-20' };
  expect(epocaSiembra(cultivos['judia verde'], '2026-05-10', corta).hasta).toBe('2026-06-21');
  expect(epocaSiembra(cultivos['judia verde'], '2026-06-25', corta).enEpoca).toBe(false);
  expect(epocaSiembra(cultivos.zanahoria, '2026-05-10', corta).hasta).toBe('2026-08-31');
});

test('saca el clima de las temperaturas de varios anios', () => {
  const frio = diario('2021-01-01', '2025-12-31', (f) => (f.slice(5) <= '05-08' || f.slice(5) >= '10-20' ? -1 : 8));
  expect(calcularClima(frio, 42)).toEqual({ zona: 'fria', ultima: '05-08', primera: '10-20' });
  const medio = diario('2021-01-01', '2025-12-31', (f) => (f.slice(5) <= '03-20' || f.slice(5) >= '11-25' ? -1 : 8));
  expect(calcularClima(medio, 40)).toEqual({ zona: 'templada', ultima: '03-20', primera: '11-25' });
  const calor = diario('2021-01-01', '2025-12-31', () => 10);
  expect(calcularClima(calor, 37)).toEqual({ zona: 'calida', ultima: null, primera: null });
  const costaFresca = diario('2021-01-01', '2025-12-31', () => 6);
  expect(calcularClima(costaFresca, 43).zona).toBe('templada');
});

const CIUDADES = [
  ['Burgos', 'fria', '04-18 04-06 04-05 04-23 04-17', '11-03 12-02 12-02 12-09 11-18', 7.5],
  ['Leon', 'fria', '04-18 04-21 04-06 04-28 03-30', '11-06 11-05 11-07 12-11 11-09', 7.4],
  ['Soria', 'fria', '05-02 04-06 04-13 04-24 05-07', '11-03 11-05 11-25 10-04 10-27', 6.4],
  ['Valladolid', 'fria', '04-18 04-06 04-05 03-06 03-17', '11-04 11-26 12-03 12-10 11-21', 8.9],
  ['Teruel', 'fria', '04-17 04-05 04-05 04-24 03-30', '11-07 12-02 11-23 12-05 11-19', 8.7],
  ['Albacete', 'templada', '03-21 04-03 03-05 03-06 03-30', '11-06 12-28 11-24 12-11 11-21', 10.5],
  ['Madrid', 'templada', '03-10 04-04 03-05 03-06 03-15', '11-07 no 12-03 12-14 11-22', 10.2],
  ['Zaragoza', 'templada', '01-09 01-29 02-28 01-22 01-19', 'no 12-04 12-26 12-17 no', 12.4],
  ['Granada', 'templada', '01-12 01-22 03-03 01-07 02-05', '11-28 no 12-03 no 12-22', 11.7],
  ['Bilbao', 'templada', '01-08 02-26 03-05 01-20 03-17', 'no no 12-19 no no', 12],
  ['Barcelona', 'templada', '01-06 no 01-23 01-09 01-15', 'no no no no no', 12.2],
  ['Valencia', 'calida', 'no no no no no', 'no no no no no', 13.9],
  ['Sevilla', 'calida', '01-14 no no no no', 'no no no no no', 15.3],
];

function datosReales(ultimas, primeras, marzo) {
  const heladas = [ultimas, primeras].flatMap((x) => x.split(' ').map((d, i) => 2021 + i + '-' + d));
  const d = diario('2021-01-01', '2025-12-31', (f) => (heladas.includes(f) ? -1 : 5));
  d.temperature_2m_max = d.temperature_2m_min.map((min) => marzo * 2 - min);
  return d;
}

test.each(CIUDADES)('clasifica %s con sus heladas reales de 2021 a 2025', (_, zona, ultimas, primeras, marzo) => {
  expect(calcularClima(datosReales(ultimas, primeras, marzo), 40).zona).toBe(zona);
});

test('las fechas de helada van con margen y no con el anio medio', () => {
  const [, , ultimas, primeras, marzo] = CIUDADES[0];
  expect(calcularClima(datosReales(ultimas, primeras, marzo), 42)).toEqual({
    zona: 'fria',
    ultima: '04-18',
    primera: '11-18',
  });
});

test('un anio raro no cambia la zona y sin datos no inventa', () => {
  const raro = diario('2021-01-01', '2025-12-31', (f) => (f === '2023-05-20' ? -1 : 10));
  expect(calcularClima(raro, 37)).toEqual({ zona: 'calida', ultima: null, primera: null });
  expect(
    calcularClima(
      diario('2025-01-01', '2025-03-01', () => 1),
      40,
    ),
  ).toBeNull();
  expect(
    calcularClima(
      diario('2021-01-01', '2025-12-31', () => null),
      40,
    ),
  ).toBeNull();
});

test('en el sur la helada cae en su invierno', () => {
  const d = diario('2021-01-01', '2025-12-31', (f) => (f.slice(5) >= '06-01' && f.slice(5) <= '08-31' ? -1 : 9));
  const clima = calcularClima(d, -34);
  expect(clima.ultima).toMatch(/^0(8-(30|31)|9-0[1-2])$/);
  expect(clima.primera).toMatch(/^0(5-(30|31)|6-0[1-2])$/);
  const zona = { ...clima, sur: true };
  expect(puedeHelar('2026-07-10', zona)).toBe(true);
  expect(puedeHelar('2026-12-10', zona)).toBe(false);
});

test('sabe cuando puede helar', () => {
  expect(puedeHelar('2026-02-01', templada)).toBe(true);
  expect(puedeHelar('2026-05-01', templada)).toBe(false);
  expect(puedeHelar('2026-12-01', templada)).toBe(true);
  expect(puedeHelar('2026-01-10', calida)).toBe(false);
});

test('lo elegido a mano manda y el clima de otro sitio no vale', () => {
  const clima = { ...burgos, zona: 'fria', ultima: '05-08', primera: '10-20' };
  expect(zonaDe({ ciudad: burgos, clima })).toMatchObject({ zona: 'fria', origen: 'lugar', ultima: '05-08' });
  expect(zonaDe({ ciudad: burgos, clima, zona: 'calida' })).toMatchObject({ zona: 'calida', origen: 'manual' });
  expect(zonaDe({ ciudad: { latitud: 37.3, longitud: -5.9 }, clima }).origen).toBe('defecto');
});

test('el recordatorio y los ultimos dias usan el clima', () => {
  expect(recordatorioSiembra({ siembras: [], ajustes: { zona: 'fria' } }, '2026-03-05')).toContain('tomate');
  expect(recordatorioSiembra({ siembras: [] }, '2026-03-05')).not.toContain('tomate');
  expect(ultimosDias('2026-05-20', templada).map((x) => x.clave)).toContain('tomate');
  expect(ultimosDias('2026-05-10', templada)).toEqual([]);
});

describe('pedir el clima', () => {
  const bueno = diario('2021-01-01', '2025-12-31', () => 10);

  afterEach(() => {
    delete global.fetch;
  });

  test('pide cinco anios completos del sitio', async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ daily: bueno }) }));
    await expect(obtenerClima(37.3, -5.9, 2026)).resolves.toMatchObject({ latitud: 37.3, zona: 'calida' });
    expect(global.fetch.mock.calls[0][0]).toContain('start_date=2021-01-01&end_date=2025-12-31');
    global.fetch = jest.fn(async () => ({ ok: false }));
    await expect(obtenerClima(37.3, -5.9, 2026)).rejects.toThrow('clima');
  });

  test('solo lo pide si hay ciudad nueva y lo guarda', async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ daily: bueno }) }));
    const guardar = jest.fn();
    await renderHook(() => useClima({ ajustes: {} }, guardar, true));
    await renderHook(() => useClima({ ajustes: { ciudad: burgos } }, guardar, false));
    await renderHook(() =>
      useClima({ ajustes: { ciudad: burgos, clima: { ...burgos, zona: 'fria' } } }, guardar, true),
    );
    expect(global.fetch).not.toHaveBeenCalled();
    await renderHook(() => useClima({ ajustes: { ciudad: burgos } }, guardar, true));
    await waitFor(() => expect(guardar).toHaveBeenCalledWith({ clima: expect.objectContaining({ zona: 'calida' }) }));
  });

  test('si falla no guarda nada', async () => {
    global.fetch = jest.fn(async () => {
      throw new Error('sin red');
    });
    const guardar = jest.fn();
    await renderHook(() => useClima({ ajustes: { ciudad: burgos } }, guardar, true));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(guardar).not.toHaveBeenCalled();
  });
});

test('para sembrar ahora sale una sola vez cada cultivo, antes lo que se acaba', () => {
  const zona = zonaDe({});
  const lista = paraSembrarAhora('2026-05-20', zona, [{ cultivo: 'Pepino' }]);
  const claves = lista.map((x) => x.clave);
  expect(new Set(claves).size).toBe(claves.length);
  expect([...claves].sort()).toEqual(paraSembrar(5, zona));
  const acaban = ultimosDias('2026-05-20', zona).map((x) => x.clave);
  expect(claves.slice(0, acaban.length).sort()).toEqual([...acaban].sort());
  expect(lista.find((x) => x.clave === 'tomate').hasta).toBe('2026-05-31');
  expect(paraSembrarAhora('2026-05-02', zona, [{ cultivo: 'Pepino' }])[0]).toEqual({ clave: 'pepino', hasta: null });
});
