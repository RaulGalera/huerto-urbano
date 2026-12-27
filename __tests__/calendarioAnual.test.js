import { diasPrevistos } from '../src/diasCosecha';
import {
  aniosConDatos,
  barrasDelAnio,
  filaCultivo,
  filasCultivos,
  mesesDeCosecha,
  posicionEnAnio,
  proximosMeses,
} from '../src/calendarioAnual';
import { cultivos, sumarDias } from '../src/cultivos';
import { epocaSiembra, zonaDe } from '../src/clima';

const zona = zonaDe({});
const base = { temporadas: [], parcelas: [], siembras: [], cosechas: [], semillas: [], ajustes: {} };

describe('calendario de todos los cultivos', () => {
  test('la cosecha sale de sumar los días a los meses de siembra', () => {
    const tomate = filaCultivo('tomate', zona, 2027);
    expect(tomate.siembra).toEqual([2, 3, 4, 5]);
    expect(tomate.cosecha).toEqual([6, 7, 8, 9, 10]);
    expect(tomate.anios).toBe(0);
  });

  test('la cosecha pasa al año siguiente si hace falta', () => {
    expect(filaCultivo('ajo', zona, 2027).cosecha).toEqual([4, 5, 6, 7, 8]);
    expect(filaCultivo('haba', zona, 2027).cosecha).toEqual([2, 3, 4, 5]);
  });

  test('el espárrago avisa de que tarda dos años', () => {
    const f = filaCultivo('esparrago', zona, 2027);
    expect(f.anios).toBe(2);
    expect(f.cosecha.length).toBeGreaterThan(0);
  });

  test('salen todos los cultivos y se puede elegir un mes', () => {
    expect(filasCultivos(zona, 2027)).toHaveLength(Object.keys(cultivos).length);
    const enero = filasCultivos(zona, 2027, 1).map((f) => f.clave);
    expect(enero).toContain('cebolla');
    expect(enero).toContain('ajo');
    expect(enero).not.toContain('tomate');
  });

  test('cambia con el clima del huerto', () => {
    const fria = zonaDe({ zona: 'fria' });
    expect(filaCultivo('patata', fria, 2027).siembra).toEqual([4, 5]);
  });
});

describe('barras de mis siembras', () => {
  const tomate = { id: 's1', cultivo: 'Tomate', variedad: 'Raf', fecha: '2027-04-01' };
  const ajo = { id: 's2', cultivo: 'Ajo', fecha: '2026-11-01' };
  const raro = { id: 's3', cultivo: 'Planta rara', fecha: '2027-03-01' };

  test('la posición va de 0 a 1 y no se sale del año', () => {
    expect(posicionEnAnio('2027-01-01', 2027)).toBe(0);
    expect(posicionEnAnio('2026-05-01', 2027)).toBe(0);
    expect(posicionEnAnio('2028-05-01', 2027)).toBe(1);
    expect(posicionEnAnio('2027-07-02', 2027)).toBeCloseTo(0.5, 2);
  });

  test('una siembra de otoño sale en los dos años', () => {
    const datos = { ...base, siembras: [tomate, ajo] };
    expect(barrasDelAnio(datos, 2026).map((b) => b.id)).toEqual(['s2']);
    expect(barrasDelAnio(datos, 2027).map((b) => b.id)).toEqual(['s2', 's1']);
    expect(barrasDelAnio(datos, 2027)[0].inicio).toBe(0);
    expect(barrasDelAnio(datos, 2028)).toEqual([]);
  });

  test('con cosechas la barra llega hasta la última y las marca', () => {
    const datos = {
      ...base,
      siembras: [tomate],
      cosechas: [
        { id: 'c2', siembraId: 's1', fecha: '2027-08-20', kilos: 1 },
        { id: 'c1', siembraId: 's1', fecha: '2027-07-01', kilos: 1 },
      ],
    };
    const [b] = barrasDelAnio(datos, 2027);
    expect(b.nombre).toBe('Tomate Raf');
    expect(b.hasta).toBe('2027-08-20');
    expect(b.puntos).toHaveLength(2);
    expect(b.puntos[0]).toBeLessThan(b.puntos[1]);
  });

  test('un cultivo desconocido no rompe nada', () => {
    const [b] = barrasDelAnio({ ...base, siembras: [raro] }, 2027);
    expect(b.prevista).toBeNull();
    expect(b.inicio).toBe(b.fin);
  });

  test('solo se ofrecen los años que tienen algo', () => {
    expect(aniosConDatos(base, '2026-12-23')).toEqual([2026]);
    expect(aniosConDatos({ ...base, siembras: [ajo] }, '2026-12-23')).toEqual([2026, 2027]);
  });
});

describe('meses sin cosecha', () => {
  test('los próximos meses cruzan el año', () => {
    const meses = proximosMeses('2026-11-30', 4);
    expect(meses.map((m) => m.clave)).toEqual(['2026-12', '2027-01', '2027-02', '2027-03']);
    expect(meses[2].hasta).toBe('2027-02-28');
  });

  test('un mes con cosecha dice cuál y no da ideas', () => {
    const datos = { ...base, siembras: [{ id: 's1', cultivo: 'Tomate', fecha: '2027-04-10' }] };
    const meses = mesesDeCosecha(datos, '2027-05-05');
    expect(meses.map((m) => m.cultivos.length > 0)).toEqual([true, true, true, true, false, false]);
    expect(meses[0].cultivos).toEqual(['Tomate']);
    expect(meses[0].ideas).toEqual([]);
  });

  test('una siembra vieja que nadie cosechó no cuenta para siempre', () => {
    const datos = { ...base, siembras: [{ id: 's1', cultivo: 'Tomate', fecha: '2025-04-10' }] };
    expect(mesesDeCosecha(datos, '2027-05-05').every((m) => !m.cultivos.length)).toBe(true);
  });

  test('una lechuga se cosecha una vez y un tomate sigue dando', () => {
    const meses = (cultivo) => {
      const datos = {
        ...base,
        siembras: [{ id: 's1', cultivo, fecha: '2027-03-01' }],
        cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2027-06-10' }],
      };
      return mesesDeCosecha(datos, '2027-06-12').filter((m) => m.cultivos.length).length;
    };
    expect(meses('Lechuga')).toBe(1);
    expect(meses('Tomate')).toBe(2);
  });

  test('las ideas se siembran en época y llegan ese mes', () => {
    const fecha = '2027-03-10';
    mesesDeCosecha(base, fecha).forEach((mes) => {
      expect(mes.ideas.length).toBeLessThanOrEqual(3);
      mes.ideas.forEach((idea) => {
        const llega = sumarDias(
          idea.sembrar,
          diasPrevistos(cultivos[idea.clave], { fecha: idea.sembrar, origen: 'semilla' }),
        );
        expect(idea.sembrar >= fecha).toBe(true);
        expect(llega >= mes.desde && llega <= mes.hasta).toBe(true);
        expect(epocaSiembra(cultivos[idea.clave], idea.sembrar, zona).enEpoca).toBe(true);
      });
    });
  });

  test('en pleno invierno ya no da tiempo para el mes que viene', () => {
    expect(mesesDeCosecha(base, '2026-12-23')[0].ideas).toEqual([]);
  });

  test('primero propone las semillas que tienes en casa', () => {
    const semillas = [
      { id: 'a', cultivo: 'Remolacha', cantidad: 20 },
      { id: 'b', cultivo: 'Nabo', cantidad: 0 },
    ];
    const julio = mesesDeCosecha({ ...base, semillas }, '2027-03-10').find((m) => m.mes === 7);
    expect(julio.ideas[0]).toMatchObject({ clave: 'remolacha', tienes: true });
    expect(julio.ideas.slice(1).some((i) => i.tienes)).toBe(false);
  });

  test('una siembra pasada y ya cosechada no cuenta para siempre', () => {
    const datos = {
      ...base,
      siembras: [{ id: 's1', cultivo: 'Lechuga', fecha: '2026-03-01' }],
      cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2026-05-01', kilos: 1 }],
    };
    expect(mesesDeCosecha(datos, '2026-10-01').every((m) => !m.cultivos.length)).toBe(true);
  });
});
