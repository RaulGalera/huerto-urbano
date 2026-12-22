import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { DatosProvider } from '../src/datos';
import Sensores from '../src/pantallas/Sensores';
import { estadoHumedad, haceCuanto, minimoDe, textoLectura, tieneDispositivos, useIot } from '../src/iot';
import { CuentaContext } from '../src/contextoCuenta';
import { ponerIdioma } from '../src/idioma';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

test('describe la lectura de un sensor', () => {
  expect(textoLectura({ humedad: 41.4, temperatura: 21.55, bateria: 80 })).toBe(
    '41 % humedad · 21,6 °C · batería 80 %',
  );
  expect(textoLectura(null)).toBe('');
});

test('avisa si la tierra esta seca, cerca del minimo o bien', () => {
  expect(estadoHumedad({ humedad: 20 }, 30).texto).toBe('Tierra seca: 20 % humedad');
  expect(estadoHumedad({ humedad: 35 }, 30).icono).toBe('time');
  expect(estadoHumedad({ humedad: 60 }, 30).icono).toBe('checkmark-circle');
  expect(estadoHumedad({ error: 'x' }).texto).toBe('Sensor sin conexión');
  expect(estadoHumedad({ humedad: 10, valvula: 'abierta' }).texto).toBe('Regando');
  expect(estadoHumedad({})).toBeNull();
});

test('usa la humedad minima de la parcela o la de por defecto', () => {
  expect(minimoDe({ humedadMin: 45 })).toBe(45);
  expect(minimoDe({})).toBe(30);
  expect(tieneDispositivos({ valvula: 'v1' })).toBe(true);
  expect(tieneDispositivos({})).toBe(false);
});

test('dice hace cuanto fue la lectura en los dos idiomas', () => {
  const ahora = Date.parse('2026-12-01T10:00:00Z');
  expect(haceCuanto('2026-12-01T09:55:00Z', ahora)).toBe('hace 5 min');
  expect(haceCuanto('2026-12-01T07:00:00Z', ahora)).toBe('hace 3 h');
  ponerIdioma('en');
  expect(haceCuanto('2026-12-01T09:55:00Z', ahora)).toBe('5 min ago');
  ponerIdioma('es');
});

function iotFalso(info) {
  return {
    disponible: true,
    info,
    error: '',
    ocupado: false,
    lecturas: (info && info.lecturas) || {},
    recargar: jest.fn(),
    leer: jest.fn(),
    conectar: jest.fn(async () => ({})),
    desconectar: jest.fn(),
    regar: jest.fn(async () => null),
    cerrar: jest.fn(),
  };
}

async function pintar(iot, parcelas = []) {
  await AsyncStorage.setItem(
    'huerto_datos_u1',
    JSON.stringify({ temporadas: [], parcelas, siembras: [], riegos: [], cosechas: [], ajustes: {} }),
  );
  await render(
    <DatosProvider usuarioId="u1">
      <Sensores iot={iot} onCerrar={() => {}} />
    </DatosProvider>,
  );
}

beforeEach(() => AsyncStorage.clear());

test('sin conectar deja elegir el modo demostracion', async () => {
  const iot = iotFalso({ modo: null, tuyaDisponible: false, lecturas: {} });
  await pintar(iot);
  expect(screen.getByText('El servidor todavía no tiene activada la conexión con Tuya. Usa el modo demostración.'));
  await fireEvent.press(screen.getAllByText('Modo demostración')[0]);
  await fireEvent.press(screen.getByText('Activar modo demostración'));
  expect(iot.conectar).toHaveBeenCalledWith({ modo: 'demo' });
});

test('manda las credenciales de Tuya al conectar', async () => {
  const iot = iotFalso({ modo: null, tuyaDisponible: true, lecturas: {} });
  await pintar(iot);
  await fireEvent.changeText(screen.getByLabelText('ID de acceso (Access ID)'), 'abc123456');
  await fireEvent.changeText(screen.getByLabelText('Clave secreta (Access Secret)'), 'secreto99');
  await fireEvent.press(screen.getByText('Conectar con Tuya'));
  expect(iot.conectar).toHaveBeenCalledWith({
    modo: 'tuya',
    region: 'eu',
    accessId: 'abc123456',
    accessSecret: 'secreto99',
  });
});

test('muestra las lecturas de cada parcela y deja regar', async () => {
  const iot = iotFalso({
    modo: 'demo',
    lecturas: {
      p1: { fecha: new Date().toISOString(), humedad: 18, temperatura: 20, historial: [] },
    },
  });
  await pintar(iot, [
    { id: 'p1', nombre: 'Bancal 1', sensor: 's1', valvula: 'v1', riegoMinutos: 7 },
    { id: 'p2', nombre: 'Sin sensores' },
  ]);
  expect(await screen.findByText('Bancal 1')).toBeTruthy();
  expect(screen.queryByText('Sin sensores')).toBeNull();
  expect(screen.getByText('Tierra seca: 18 % humedad')).toBeTruthy();
  await fireEvent.press(screen.getByText('Regar 7 min'));
  expect(iot.regar).toHaveBeenCalledWith('p1');
  await fireEvent.press(screen.getByText('Leer ahora'));
  expect(iot.leer).toHaveBeenCalled();
});

test('useIot habla con la nube y guarda el error sin romperse', async () => {
  const llamadas = [];
  let falla = false;
  const nube = {
    api: async (metodo, ruta, cuerpo) => {
      llamadas.push([metodo, ruta, cuerpo]);
      if (falla) throw new Error('Tuya no responde');
      if (ruta.startsWith('/iot/regar')) return { riego: { id: 'r1' } };
      return { modo: 'demo', lecturas: { p1: { humedad: 40 } } };
    },
  };
  const wrapper = ({ children }) => <CuentaContext.Provider value={{ nube }}>{children}</CuentaContext.Provider>;
  const { result } = await renderHook(() => useIot(), { wrapper });
  expect(result.current.lecturas).toEqual({ p1: { humedad: 40 } });
  let r;
  await act(async () => (r = await result.current.regar('p1', 5)));
  expect(r).toEqual({ id: 'r1' });
  await act(async () => (r = await result.current.cerrar('p1')));
  await act(async () => (r = await result.current.conectar({ modo: 'demo' })));
  await act(async () => (r = await result.current.desconectar()));
  expect(r).toBe(true);
  expect(llamadas).toEqual([
    ['GET', '/iot', undefined],
    ['POST', '/iot/regar/p1', { minutos: 5 }],
    ['POST', '/iot/leer', undefined],
    ['POST', '/iot/cerrar/p1', undefined],
    ['POST', '/iot/leer', undefined],
    ['PUT', '/iot', { modo: 'demo' }],
    ['DELETE', '/iot', undefined],
    ['GET', '/iot', undefined],
  ]);
  falla = true;
  await act(async () => (r = await result.current.leer()));
  expect(r).toBe(null);
  expect(result.current.error).toBe('Tuya no responde');
  expect(result.current.ocupado).toBe(false);
});

test('sin cuenta en la nube useIot no hace nada', async () => {
  const wrapper = ({ children }) => <CuentaContext.Provider value={{ nube: null }}>{children}</CuentaContext.Provider>;
  const { result } = await renderHook(() => useIot(), { wrapper });
  expect(result.current.disponible).toBe(false);
  expect(await result.current.recargar()).toBe(null);
});
