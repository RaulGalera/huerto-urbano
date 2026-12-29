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
    expect(screen.queryByText('0 días seguidos')).toBeNull();
    await fireEvent.press(screen.getByText('Crear mi parcela'));
    expect(onIr).toHaveBeenCalledWith('parcelas', true, { vuelve: 'inicio' });
    await fireEvent.press(screen.getByLabelText('Sembrar'));
    expect(onIr).toHaveBeenCalledWith('siembras', true, { vuelve: 'inicio' });
  });

  test('sin dias seguidos no se ensena la racha y las acciones van antes que la epoca', async () => {
    const parcelas = [{ id: 'p', nombre: 'Patio' }];
    const { montar } = require('./ayuda/montar');
    await montar(<Inicio onIr={() => {}} onPerfil={() => {}} />, { parcelas, riegos: [], siembras: [], cosechas: [] });
    expect(await screen.findByText('Segundo paso: qué has plantado')).toBeTruthy();
    expect(screen.queryByText(/días? seguidos?/)).toBeNull();
    const textos = screen.getAllByText(/^(¿Qué quieres hacer\?|Empieza la época de sembrar|Mis plantas)$/);
    const orden = textos.map((x) => x.props.children);
    expect(orden[0]).toBe('¿Qué quieres hacer?');
    expect(orden[orden.length - 1]).toBe('Mis plantas');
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
    ['Planificar', 'Mi huerto', 'Aprender', 'Ajustes'].forEach((x) =>
      expect(screen.getByRole('header', { name: x })).toBeTruthy(),
    );
    ['Plano del huerto', 'Calendario y cantidades', 'Mis semillas'].forEach((x) =>
      expect(screen.getAllByText(x)).toHaveLength(1),
    );
    expect(screen.queryByText(/^Cambiar a modo/)).toBeNull();
    expect(screen.queryByText('Estadísticas y dinero')).toBeNull();
    await fireEvent.press(screen.getByText('Temporadas'));
    expect(onIr).toHaveBeenCalledWith('temporadas');
  });
});

test('Más del modo sencillo no separa lo de planificar', async () => {
  const { montar } = require('./ayuda/montar');
  await montar(<Mas onIr={jest.fn()} onPerfil={() => {}} />, {}, { modo: 'sencillo' });
  expect(await screen.findByText('Plano del huerto')).toBeTruthy();
  ['Planificar', 'Temporadas', 'Calendario y cantidades', 'Diario del huerto'].forEach((x) =>
    expect(screen.queryByText(x)).toBeNull(),
  );
});

test('desde Más del modo sencillo se encuentra dónde cambiar de modo', async () => {
  const { montar } = require('./ayuda/montar');
  const onPerfil = jest.fn();
  await montar(<Mas onIr={jest.fn()} onPerfil={onPerfil} />, {}, { modo: 'sencillo' });
  await fireEvent.press(await screen.findByText(/^Modo sencillo o completo/));
  expect(onPerfil).toHaveBeenCalled();
  expect(screen.queryByText(/^Cambiar a modo/)).toBeNull();
});

describe('el dia a dia desde el inicio', () => {
  const { waitFor } = require('@testing-library/react-native');
  const { leer, montar } = require('./ayuda/montar');
  const { NotificacionProvider } = require('../src/componentes/Notificacion');
  const { fechaLocal } = require('../src/util');
  const hoy = fechaLocal();
  const temporadas = [{ id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' }];
  const parcelas = ['Norte', 'Sur', 'Este', 'Oeste'].map((nombre) => ({ id: nombre, nombre }));
  const siembras = parcelas.map((p) => ({
    id: 's' + p.id,
    cultivo: 'Lechuga',
    parcelaId: p.id,
    temporadaId: 't1',
    fecha: '2001-03-01',
  }));
  const datos = { ...vacio, temporadas, parcelas, siembras };

  function inicio(onIr = () => {}) {
    return (
      <NotificacionProvider>
        <Inicio onIr={onIr} onPerfil={() => {}} />
      </NotificacionProvider>
    );
  }

  beforeEach(() => AsyncStorage.clear());

  test('apunta el riego de todas las que tienen sed y se puede deshacer', async () => {
    await montar(inicio(), datos);
    expect(await screen.findByText('Y 1 parcela más')).toBeTruthy();
    await fireEvent.press(screen.getByText('Las he regado todas'));
    await waitFor(() => expect(leer().riegos).toHaveLength(4));
    expect(leer().riegos.every((r) => r.fecha === hoy)).toBe(true);
    expect(screen.getByText('¡Apuntado! Has regado 4 parcelas.')).toBeTruthy();
    expect(screen.queryByText('Tus plantas tienen sed')).toBeNull();
    await fireEvent.press(screen.getByText('Deshacer'));
    await waitFor(() => expect(leer().riegos).toHaveLength(0));
  });

  test('el boton Regar deja elegir una parcela o todas', async () => {
    await montar(inicio(), datos);
    await fireEvent.press(await screen.findByLabelText('Regar'));
    await fireEvent.press(screen.getByText('Todas'));
    await waitFor(() => expect(leer().riegos).toHaveLength(4));
  });

  test('un riego de hoy no se apunta dos veces', async () => {
    await montar(inicio(), datos);
    await fireEvent.press(await screen.findByLabelText('Regar'));
    await fireEvent.press(screen.getByText('Sur'));
    await waitFor(() => expect(leer().riegos).toHaveLength(1));
    await fireEvent.press(screen.getByLabelText('Regar'));
    expect(screen.getByText('Regada hoy')).toBeTruthy();
    await fireEvent.press(screen.getByText('Las que faltan'));
    await waitFor(() => expect(leer().riegos).toHaveLength(4));
    expect(new Set(leer().riegos.map((r) => r.parcelaId)).size).toBe(4);
    await fireEvent.press(screen.getByLabelText('Regar'));
    expect(screen.queryByText('Las que faltan')).toBeNull();
    await fireEvent.press(screen.getAllByText('Sur').pop());
    expect(screen.getByText('El riego de hoy ya estaba apuntado.')).toBeTruthy();
    expect(leer().riegos).toHaveLength(4);
  });

  test('una planta lista lleva a su cosecha ya elegida', async () => {
    const onIr = jest.fn();
    await montar(inicio(onIr), { ...datos, siembras: siembras.slice(0, 1) });
    await fireEvent.press(await screen.findByLabelText('Cosechar Lechuga'));
    expect(onIr).toHaveBeenCalledWith('cosechas', true, { vuelve: 'inicio', valores: { siembraId: 'sNorte' } });
  });
});
