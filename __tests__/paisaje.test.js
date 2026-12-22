import { act, render, screen } from '@testing-library/react-native';
import { cieloDe, coloresCielo, estacionDe, momentoDe } from '../src/paisaje';
import { crecimiento, FASES, formaDe, textoFase } from '../src/crecimiento';
import { cultivos } from '../src/cultivos';
import { resumirTiempo, tiempoGuardado } from '../src/useTiempo';
import { iconoCultivo } from '../src/iconosCultivo';
import IconoCultivo from '../src/componentes/IconoCultivo';
import Paisaje from '../src/componentes/Paisaje';
import Planta from '../src/componentes/Planta';
import BarraCrecer from '../src/componentes/BarraCrecer';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const ESTACIONES = ['primavera', 'verano', 'otono', 'invierno'];
const oculto = { includeHiddenElements: true };

describe('paisaje', () => {
  test('la estacion cambia el dia justo y se invierte en el hemisferio sur', () => {
    expect(estacionDe('2026-03-19')).toBe('invierno');
    expect(estacionDe('2026-03-20')).toBe('primavera');
    expect(estacionDe('2026-06-21')).toBe('verano');
    expect(estacionDe('2026-09-22')).toBe('otono');
    expect(estacionDe('2026-12-20')).toBe('otono');
    expect(estacionDe('2026-12-22')).toBe('invierno');
    expect(estacionDe('2026-01-05')).toBe('invierno');
    expect(estacionDe('2026-12-22', -34)).toBe('verano');
  });

  test('de noche, al salir y al ponerse el sol', () => {
    expect(momentoDe(18, 'invierno')).toBe('noche');
    expect(momentoDe(17, 'invierno')).toBe('atardecer');
    expect(momentoDe(18, 'verano')).toBe('dia');
    expect(momentoDe(7, 'verano')).toBe('atardecer');
    expect(momentoDe(0, 'verano')).toBe('noche');
  });

  test('el codigo del tiempo da el cielo', () => {
    expect([null, 0, 3, 45, 55, 61, 71, 80, 85, 95].map(cieloDe)).toEqual([
      'despejado',
      'despejado',
      'nubes',
      'niebla',
      'lluvia',
      'lluvia',
      'nieve',
      'lluvia',
      'nieve',
      'tormenta',
    ]);
  });

  test('se dibuja en todas las combinaciones', async () => {
    for (const estacion of ESTACIONES)
      for (const momento of ['dia', 'atardecer', 'noche'])
        for (const cielo of ['despejado', 'nubes', 'niebla', 'lluvia', 'nieve', 'tormenta']) {
          expect(coloresCielo(estacion, momento, cielo)).toHaveLength(2);
          await render(<Paisaje estacion={estacion} momento={momento} cielo={cielo} />);
          const vista = screen.getByTestId('paisaje-' + estacion + '-' + momento + '-' + cielo, oculto);
          await act(() => vista.props.onLayout({ nativeEvent: { layout: { width: 900 } } }));
          await screen.unmount();
        }
  });
});

describe('crecimiento', () => {
  const siembra = { id: 's', cultivo: 'Tomate', fecha: '2026-01-01' };

  test('pasa por todas las fases hasta la cosecha', () => {
    const fechas = ['2026-01-01', '2026-01-15', '2026-02-10', '2026-03-05', '2026-03-22'];
    expect(fechas.map((f) => crecimiento(siembra, [], f).fase)).toEqual(FASES);
    expect(FASES.map(textoFase)).toEqual(['Semilla', 'Brote', 'Planta', 'Casi lista', 'Lista']);
  });

  test('una siembra futura no da avance negativo y una pasada no pasa de uno', () => {
    expect(crecimiento(siembra, [], '2025-12-01').avance).toBe(0);
    expect(crecimiento(siembra, [], '2027-12-01').avance).toBe(1);
    expect(crecimiento(siembra, [{ siembraId: 's' }], '2026-01-20').fase).toBe('lista');
  });

  test('un cultivo desconocido no tiene barra', async () => {
    const r = crecimiento({ ...siembra, cultivo: 'Planta rara' }, [], '2026-02-01');
    expect(r).toEqual({ fase: 'planta', avance: null });
    await render(<BarraCrecer avance={r.avance} />);
    expect(screen.queryByTestId('barra-crecer', oculto)).toBeNull();
  });

  test('todos los cultivos del catalogo se dibujan en todas las fases', async () => {
    expect(formaDe('Zanahorias')).toBe('raiz');
    expect(formaDe('Lechuga')).toBe('hoja');
    expect(formaDe(undefined)).toBe('mata');
    for (const cultivo of [...Object.keys(cultivos), 'Planta rara', undefined])
      for (const fase of FASES) {
        await render(<Planta cultivo={cultivo} fase={fase} />);
        expect(screen.getByTestId('planta-' + fase, oculto)).toBeTruthy();
        await screen.unmount();
      }
  });
});

describe('dibujos de los cultivos', () => {
  test('cada cultivo del catalogo tiene su figura y ninguno usa la de otro', async () => {
    const vistas = {};
    Object.keys(cultivos).forEach((c) => {
      const { imagen, dibujo } = iconoCultivo(c);
      const figura = dibujo || imagen;
      expect(figura).toBeTruthy();
      if (!['hoja', 'vaina', 'hierba'].includes(figura)) expect([c, vistas[figura]]).toEqual([c, undefined]);
      vistas[figura] = c;
    });
    for (const c of Object.keys(cultivos).filter((k) => iconoCultivo(k).dibujo)) {
      await render(<IconoCultivo cultivo={c} />);
      expect(screen.getByTestId('figura-' + iconoCultivo(c).dibujo, oculto)).toBeTruthy();
      await screen.unmount();
    }
  });
});

describe('tiempo de la cabecera', () => {
  const real = global.fetch;
  afterEach(() => (global.fetch = real));

  test('guarda la respuesta un rato y vuelve a pedir si falla', async () => {
    const json = {
      current: { time: '2026-12-22T12:00', temperature_2m: 8.4, weather_code: 61 },
      daily: {
        time: ['2026-12-22'],
        weather_code: [61],
        temperature_2m_max: [9],
        temperature_2m_min: [2],
        precipitation_sum: [4],
        precipitation_probability_max: [90],
      },
    };
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(tiempoGuardado(1, 2, { ahora: 0 })).rejects.toThrow();
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(json) }));
    const r = await tiempoGuardado(1, 2, { ahora: 0 });
    await tiempoGuardado(1, 2, { ahora: 1000 });
    expect(global.fetch).toHaveBeenCalledTimes(2);
    await tiempoGuardado(1, 2, { ahora: 1000, otraVez: true });
    expect(global.fetch).toHaveBeenCalledTimes(4);
    expect(resumirTiempo({ nombre: 'Madrid', actual: r.actual })).toMatchObject({ grados: 8, texto: 'Lluvia' });
    expect(resumirTiempo(null)).toBeNull();
    expect(resumirTiempo({ nombre: 'x', actual: {} })).toBeNull();
  });
});
