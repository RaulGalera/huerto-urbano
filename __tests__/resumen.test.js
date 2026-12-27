import { Alert } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { mockFicheros } from 'expo-file-system';
import { leer, montar } from './ayuda/montar';
import { fechaLocal } from '../src/util';
import { olvidarTiempo } from '../src/useTiempo';
import { vacio } from '../src/modelo';
import { crearDatosEjemplo } from '../src/ejemplo';
import { NotificacionProvider } from '../src/componentes/Notificacion';
import Resumen from '../src/pantallas/Resumen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('expo-file-system', () => {
  const mockFicheros = { preview: jest.fn(), escritos: [] };
  class Directory {
    constructor(...partes) {
      this.uri = partes.join('/');
      this.exists = false;
    }
    create() {
      this.exists = true;
    }
  }
  class File {
    constructor(carpeta, nombre) {
      this.uri = carpeta.uri + '/' + nombre;
      this.exists = true;
    }
    delete() {}
    create() {}
    async write(datos) {
      mockFicheros.escritos.push({ uri: this.uri, datos });
    }
    preview() {
      return mockFicheros.preview();
    }
  }
  return { Directory, File, Paths: { document: 'doc' }, mockFicheros };
});

function sumar(iso, n) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return fechaLocal(d);
}

const hoy = fechaLocal();

function prevision({ lluvia = [0, 0, 0, 0], maxima = 20 } = {}) {
  return {
    current: { time: hoy + 'T10:00', temperature_2m: 14.6, weather_code: 0 },
    daily: {
      time: [sumar(hoy, -1), hoy, sumar(hoy, 1), sumar(hoy, 2)],
      weather_code: [63, 0, 3, 95],
      temperature_2m_max: [maxima, maxima, maxima, maxima],
      temperature_2m_min: [5, 6, 7, 8],
      precipitation_sum: lluvia,
      precipitation_probability_max: [80, 10, 20, 90],
    },
  };
}

function responder(cuerpo) {
  olvidarTiempo();
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => cuerpo }));
}

const datos = {
  temporadas: [
    { id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' },
    { id: 't2', nombre: 'Vieja', inicio: '1990-01-01', fin: '1990-06-30' },
  ],
  parcelas: [
    { id: 'p1', nombre: 'Bancal Norte', gastos: 10 },
    { id: 'p2', nombre: 'Bancal Sur', gastos: '' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-10' },
    { id: 's2', cultivo: 'Lechuga', parcelaId: 'p2', temporadaId: 't1', fecha: sumar(hoy, -50) },
    { id: 's3', cultivo: 'Rabanito', parcelaId: 'p2', temporadaId: 't1', fecha: sumar(hoy, -20) },
    { id: 's4', cultivo: 'Patata', parcelaId: 'p1', temporadaId: 't2', fecha: '1990-02-01' },
  ],
  riegos: [{ id: 'r1', parcelaId: 'p1', fecha: '2001-04-01', litros: 100 }],
  cosechas: [
    { id: 'c1', siembraId: 's1', fecha: '2001-07-01', kilos: 4, destino: 'venta', precioVenta: 3 },
    { id: 'c2', siembraId: 's4', fecha: '1990-05-01', kilos: 10 },
  ],
  ajustes: {},
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.restoreAllMocks();
  mockFicheros.escritos = [];
  responder(prevision());
});

describe('Resumen', () => {
  test('resume la temporada actual y la compara con la anterior', async () => {
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByText('Beneficio de la temporada')).toBeTruthy();
    expect(screen.getByText('Lechuga (Bancal Sur) lista para cosechar')).toBeTruthy();
    expect(screen.getByText('12,00 EUR')).toBeTruthy();
    expect(screen.queryByText('Por cultivo')).toBeNull();
    await fireEvent.press(screen.getByText('Ver por parcela y por cultivo'));
    expect(screen.getByText('Por parcela')).toBeTruthy();
    expect(screen.getByText('Por cultivo')).toBeTruthy();
    expect(screen.getByText('-10,00 EUR')).toBeTruthy();
    expect(screen.getAllByText('1,80 EUR').length).toBeGreaterThan(0);
    expect(screen.getByText('Frente a Vieja')).toBeTruthy();
    expect(screen.getByText('+200%')).toBeTruthy();
  });

  test('se puede ver otra temporada', async () => {
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByText('Vieja'));
    expect(screen.getAllByText('10').length).toBeGreaterThan(0);
    expect(screen.getByText('Lechuga (Bancal Sur) lista para cosechar')).toBeTruthy();
    expect(screen.queryByText(/Frente a/)).toBeNull();
  });

  test('en el modo sencillo no repite el inicio', async () => {
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByRole('header', { name: 'Estadísticas y dinero' })).toBeTruthy();
    expect(screen.queryByText('Toca regar')).toBeNull();
    expect(screen.queryByText('¿Empiezas en el huerto?')).toBeNull();
    expect(screen.queryByLabelText(/Mi cuenta/)).toBeNull();
  });

  test('avisa de las parcelas sin regar y apunta el riego de hoy', async () => {
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos, { modo: 'completo' });
    expect(await screen.findByText('Toca regar')).toBeTruthy();
    expect(screen.getByText(/nunca regada/)).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Ya he regado')[0]);
    await waitFor(() => expect(leer().riegos).toHaveLength(2));
    expect(leer().riegos[1]).toMatchObject({ fecha: hoy, metodo: 'Manguera' });
  });

  test('se riegan de una vez todas las que lo piden y se puede deshacer', async () => {
    const parcelas = ['Norte', 'Sur'].map((nombre) => ({ id: nombre, nombre }));
    const temporadas = [{ id: 't', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' }];
    const siembras = parcelas.map((p) => ({
      id: 's' + p.id,
      cultivo: 'Lechuga',
      parcelaId: p.id,
      temporadaId: 't',
      fecha: '2001-03-01',
    }));
    await montar(
      <NotificacionProvider>
        <Resumen onPerfil={() => {}} onIr={() => {}} />
      </NotificacionProvider>,
      { parcelas, temporadas, siembras, riegos: [], cosechas: [], plagas: [] },
      { modo: 'completo' },
    );
    await fireEvent.press(await screen.findByText('Las he regado todas'));
    await waitFor(() => expect(leer().riegos).toHaveLength(2));
    expect(screen.queryByText('Toca regar')).toBeNull();
    await fireEvent.press(screen.getByText('Deshacer'));
    await waitFor(() => expect(leer().riegos).toHaveLength(0));
  });

  test('sin temporadas lleva a crear una', async () => {
    const onIr = jest.fn();
    const onPerfil = jest.fn();
    await montar(<Resumen onPerfil={onPerfil} onIr={onIr} />, { ...datos, temporadas: [] }, { modo: 'completo' });
    await fireEvent.press(await screen.findByText('Crea una temporada para ver el resumen.'));
    expect(onIr).toHaveBeenCalledWith('temporadas', true);
    expect(screen.queryByText('Beneficio de la temporada')).toBeNull();
    await fireEvent.press(screen.getByLabelText('ADMIN, Mi cuenta'));
    expect(onPerfil).toHaveBeenCalled();
  });

  test('en un huerto vacio guia el primer paso y no enseña un resumen a cero', async () => {
    const onIr = jest.fn();
    await montar(<Resumen onIr={onIr} />, { ...vacio, ajustes: {} }, { modo: 'completo' });
    await fireEvent.press(await screen.findByText('Crear mi parcela'));
    expect(onIr).toHaveBeenCalledWith('parcelas', true);
    expect(screen.queryByText('Resumen de la temporada')).toBeNull();
    expect(screen.queryByText('Gráficas')).toBeNull();
  });

  test('primero lo de hoy y despues el resumen, y al reves en Estadísticas y dinero', async () => {
    const orden = async (modo) => {
      await montar(<Resumen onIr={() => {}} />, datos, { modo });
      await screen.findByText('Resumen de la temporada');
      const texto = JSON.stringify(screen.toJSON());
      await screen.unmount();
      return texto.indexOf('Calendario del huerto') < texto.indexOf('Resumen de la temporada');
    };
    expect(await orden('completo')).toBe(true);
    expect(await orden('sencillo')).toBe(false);
  });

  test('en modo sencillo sin siembras solo invita a apuntar la primera', async () => {
    const onIr = jest.fn();
    await montar(<Resumen onIr={onIr} />, { ...datos, temporadas: [], siembras: [] }, { modo: 'sencillo' });
    await fireEvent.press(await screen.findByText('Apuntar una siembra'));
    expect(onIr).toHaveBeenCalledWith('siembras', true);
    expect(screen.queryByText('Crea una temporada para ver el resumen.')).toBeNull();
  });

  test('abre la guia de cultivos', async () => {
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos, { modo: 'completo' });
    await fireEvent.press(await screen.findByText('¿Empiezas en el huerto?'));
    expect(await screen.findByText('Lo básico')).toBeTruthy();
  });

  test('crea el PDF del balance y lo abre', async () => {
    Print.printToFileAsync.mockResolvedValue({ base64: 'UERG' });
    mockFicheros.preview.mockResolvedValue();
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByLabelText('Descargar PDF'));
    await waitFor(() => expect(mockFicheros.preview).toHaveBeenCalled());
    expect(Print.printToFileAsync.mock.calls[0][0].html).toContain('Siempre');
    expect(mockFicheros.escritos[0]).toEqual({ uri: 'doc/informes/balance-siempre-' + hoy + '.pdf', datos: 'UERG' });
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
  });

  test('si no se puede abrir el PDF lo comparte', async () => {
    Print.printToFileAsync.mockResolvedValue({ base64: 'UERG' });
    mockFicheros.preview.mockRejectedValue(new Error('sin visor'));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByLabelText('Descargar PDF'));
    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalled());
    expect(Sharing.shareAsync.mock.calls[0][1]).toMatchObject({ mimeType: 'application/pdf' });
  });

  test('avisa si falla el PDF', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    Print.printToFileAsync.mockRejectedValue(new Error('sin memoria'));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByLabelText('Descargar PDF'));
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('No se pudo crear el PDF', 'sin memoria'));
  });
});

describe('Tiempo', () => {
  test('muestra la prevision y guarda la lluvia de ayer', async () => {
    responder(prevision({ lluvia: [7, 0, 0, 0] }));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByText('Tiempo en Madrid')).toBeTruthy();
    expect(screen.getByText('Mañana')).toBeTruthy();
    await waitFor(() => expect(leer().ajustes.lluvias[sumar(hoy, -1)]).toBe(7));
  });

  test('aconseja saltarse el riego si va a llover', async () => {
    responder(prevision({ lluvia: [0, 2, 3, 0] }));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByText('Van a caer unos 5 mm en dos días. Puedes saltarte el riego.')).toBeTruthy();
  });

  test('avisa del calor', async () => {
    responder(prevision({ maxima: 35 }));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByText('Hace calor. Riega a primera hora o al atardecer.')).toBeTruthy();
  });

  test('avisa si no hay conexion y se puede reintentar', async () => {
    global.fetch = jest.fn(async () => ({ ok: false }));
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    expect(await screen.findByText('No se pudo cargar el tiempo. Revisa la conexión.')).toBeTruthy();
    responder(prevision());
    await fireEvent.press(screen.getByLabelText('Actualizar el tiempo'));
    expect(await screen.findByText('Mañana')).toBeTruthy();
  });

  test('usa el GPS y guarda la ciudad', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 37.38912, longitude: -5.98451 } });
    Location.reverseGeocodeAsync.mockResolvedValue([{ city: 'Sevilla' }]);
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByText('Usar mi ubicación (GPS)'));
    expect(await screen.findByText('Tiempo en Sevilla (GPS)')).toBeTruthy();
    expect(leer().ajustes.ciudad).toEqual({ nombre: 'Sevilla', latitud: 37.3891, longitud: -5.9845, gps: true });
    expect(screen.queryByText('Usar mi ubicación (GPS)')).toBeNull();
    expect(global.fetch.mock.calls.at(-1)[0]).toContain('latitude=37.3891');
  });

  test('avisa si no hay permiso de ubicacion', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
    await montar(<Resumen onPerfil={() => {}} onIr={() => {}} />, datos);
    await fireEvent.press(await screen.findByText('Usar mi ubicación (GPS)'));
    expect(await screen.findByText('No se pudo usar el GPS. Revisa el permiso de ubicación.')).toBeTruthy();
  });
});

test('en PC la comparacion va a la izquierda y en el movil al final', async () => {
  const medidas = jest.spyOn(require('react-native'), 'useWindowDimensions');
  const orden = async (width) => {
    medidas.mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
    await montar(<Resumen onPerfil={jest.fn()} onIr={jest.fn()} />, crearDatosEjemplo(hoy));
    await screen.findByText('Frente a Temporada anterior');
    const texto = JSON.stringify(screen.toJSON());
    const antes =
      texto.indexOf('Temporada anterior', texto.indexOf('Frente a')) < texto.indexOf('Beneficio de la temporada');
    await screen.unmount();
    return antes;
  };
  expect(await orden(1366)).toBe(true);
  expect(await orden(390)).toBe(false);
  medidas.mockRestore();
});
