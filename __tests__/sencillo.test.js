import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calcularRacha, mensajeRacha } from '../src/racha';
import { iconoCultivo, imagenCultivo } from '../src/iconosCultivo';
import { esModoSencillo, PESTANAS_SENCILLO, pestanaMarcada, textoDe } from '../src/modo';
import { CuentaProvider, useCuenta } from '../src/cuenta';
import { DatosProvider } from '../src/datos';
import Login from '../src/pantallas/Login';
import Inicio from '../src/pantallas/Inicio';
import Mas from '../src/pantallas/Mas';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const vacio = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [] };

describe('racha', () => {
  test('cuenta los dias seguidos con algo apuntado', () => {
    const datos = {
      ...vacio,
      riegos: [
        { fecha: '2026-12-12' },
        { fecha: '2026-12-11' },
        { fecha: '2026-12-09', auto: 'si' },
        { fecha: '2026-12-08' },
      ],
      siembras: [{ fecha: '2026-12-10' }],
    };
    expect(calcularRacha(datos, '2026-12-12')).toEqual({ dias: 3, hoy: true });
  });

  test('si hoy no hay nada la racha sigue desde ayer', () => {
    const datos = { ...vacio, cosechas: [{ fecha: '2026-12-11' }] };
    const r = calcularRacha(datos, '2026-12-12');
    expect(r).toEqual({ dias: 1, hoy: false });
    expect(mensajeRacha(r)).toBe('Apunta algo hoy para no perder la racha.');
  });

  test('sin actividad la racha es cero', () => {
    const r = calcularRacha(vacio, '2026-12-12');
    expect(r.dias).toBe(0);
    expect(mensajeRacha(r)).toBe('Apunta algo hoy y empieza tu racha.');
  });
});

describe('iconos de cultivos', () => {
  test('usa un icono propio, el de la familia o uno generico', () => {
    expect(iconoCultivo('Zanahoria').icono).toBe('carrot');
    expect(iconoCultivo('Ajo').icono).toBe('leek');
    expect(iconoCultivo('Planta rara').icono).toBe('sprout');
    expect(iconoCultivo('').icono).toBe('sprout');
  });

  test('los cultivos conocidos usan dibujos de Fluent Emoji', () => {
    expect(iconoCultivo('Tomate').imagen).toBe('tomate');
    expect(iconoCultivo('Acelga').imagen).toBe('hoja');
    expect(iconoCultivo('Planta rara').imagen).toBe('brote');
    expect(imagenCultivo('tomate')).toBeTruthy();
    expect(imagenCultivo('no existe')).toBeNull();
    expect(iconoCultivo('Calabaza').imagen).toBeUndefined();
  });
});

describe('modo sencillo', () => {
  test('es el modo por defecto y agranda la letra', () => {
    expect(esModoSencillo({})).toBe(true);
    expect(esModoSencillo({ modo: 'completo' })).toBe(false);
    expect(textoDe({})).toBe('grande');
    expect(textoDe({ modo: 'completo' })).toBe('normal');
    expect(textoDe({ texto: 'enorme' })).toBe('enorme');
  });

  test('las pantallas de Mas marcan la pestana Mas', () => {
    expect(pestanaMarcada(PESTANAS_SENCILLO, 'riegos')).toBe('riegos');
    expect(pestanaMarcada(PESTANAS_SENCILLO, 'parcelas')).toBe('mas');
  });
});

describe('pantallas del modo sencillo', () => {
  beforeEach(() => AsyncStorage.clear());

  function Prueba({ hijo }) {
    const { cargado, usuario } = useCuenta();
    if (!cargado) return null;
    if (!usuario) return <Login />;
    return <DatosProvider usuarioId={usuario.id}>{hijo}</DatosProvider>;
  }

  async function entrar(hijo) {
    await render(
      <CuentaProvider>
        <Prueba hijo={hijo} />
      </CuentaProvider>,
    );
    await screen.findByText('Entrar');
    await fireEvent.changeText(screen.getByLabelText('Usuario'), 'admin');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'admin123');
    await fireEvent.press(screen.getByText('Entrar'));
  }

  test('el inicio guia los primeros pasos y tiene las acciones grandes', async () => {
    const onIr = jest.fn();
    await entrar(<Inicio onIr={onIr} onPerfil={() => {}} />);
    expect(await screen.findByText('Primer paso: tu parcela')).toBeTruthy();
    expect(screen.getByLabelText('Sembrar')).toBeTruthy();
    expect(screen.getByLabelText('Cosechar')).toBeTruthy();
    expect(screen.getByText('0 días seguidos')).toBeTruthy();
    await fireEvent.press(screen.getByText('Crear mi parcela'));
    expect(onIr).toHaveBeenCalledWith('parcelas', true);
    await fireEvent.press(screen.getByLabelText('Sembrar'));
    expect(onIr).toHaveBeenCalledWith('siembras', true);
  });

  test('el plano sin parcelas lleva a crear la primera', async () => {
    const onIr = jest.fn();
    await entrar(<Mas onIr={onIr} onPerfil={() => {}} />);
    await fireEvent.press(await screen.findByLabelText('Plano del huerto'));
    await fireEvent.press(await screen.findByText('Crear mi parcela'));
    expect(onIr).toHaveBeenCalledWith('parcelas', true);
  });

  test('Mas lleva a las pantallas avanzadas', async () => {
    const onIr = jest.fn();
    await entrar(<Mas onIr={onIr} onPerfil={() => {}} />);
    await fireEvent.press(await screen.findByLabelText('Estadísticas y dinero'));
    expect(onIr).toHaveBeenCalledWith('resumen');
    await fireEvent.press(screen.getByLabelText('Parcelas'));
    expect(onIr).toHaveBeenCalledWith('parcelas');
  });
});

describe('los dos modos tienen lo mismo', () => {
  const { montar } = require('./ayuda/montar');
  const { ICONOS, PESTANAS_COMPLETO } = require('../src/modo');
  const vacio2 = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [] };

  test('las pestañas usan los mismos iconos y en el mismo orden', () => {
    const orden = (l) => l.map((p) => p.clave).filter((c) => ['siembras', 'riegos', 'cosechas', 'mas'].includes(c));
    expect(orden(PESTANAS_COMPLETO)).toEqual(orden(PESTANAS_SENCILLO));
    [...PESTANAS_COMPLETO, ...PESTANAS_SENCILLO].forEach((p) => expect(p.icono).toBe(ICONOS[p.clave]));
  });

  test('Más del modo completo tiene lo que no está en sus pestañas', async () => {
    const onIr = jest.fn();
    await montar(<Mas onIr={onIr} onPerfil={() => {}} />, vacio2, { modo: 'completo' });
    for (const texto of ['Temporadas', 'Plano del huerto', 'Guía de cultivos', 'Huerto Urbano y los ODS', 'Mi cuenta'])
      expect(await screen.findByText(texto)).toBeTruthy();
    ['Mi huerto', 'Aprender', 'Ajustes'].forEach((x) => expect(screen.getByRole('header', { name: x })).toBeTruthy());
    expect(screen.getByText('Cambiar a modo sencillo')).toBeTruthy();
    expect(screen.queryByText('Estadísticas y dinero')).toBeNull();
    await fireEvent.press(screen.getByText('Temporadas'));
    expect(onIr).toHaveBeenCalledWith('temporadas');
  });
});
