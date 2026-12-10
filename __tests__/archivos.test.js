import { Share } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as Location from 'expo-location';
import { compartirTexto } from '../src/archivos';
import { descargarPdf, nombrePdf } from '../src/pdf';
import { ubicacionActual } from '../src/ubicacion';

const escritos = [];

jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => {}) }));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn(async () => ({ base64: 'UERG' })) }));
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));
jest.mock('expo-file-system', () => {
  class Directory {
    constructor(base, nombre) {
      this.uri = base.uri + '/' + nombre;
      this.exists = false;
    }
    create() {
      this.exists = true;
    }
  }
  class File {
    constructor(carpeta, nombre) {
      this.uri = carpeta.uri + '/' + nombre;
      this.exists = false;
    }
    create() {
      this.exists = true;
    }
    delete() {}
    write(texto, opciones) {
      escritos.push([this.uri, texto, opciones]);
    }
    async preview() {
      if (globalThis.sinVista) throw new Error('sin visor');
    }
  }
  return { Directory, File, Paths: { document: { uri: 'file://doc' } } };
});

beforeEach(() => {
  escritos.length = 0;
  globalThis.sinVista = false;
  jest.clearAllMocks();
});

test('compartir texto lo guarda en un archivo y abre el menu de compartir', async () => {
  expect(await compartirTexto('a;b', 'riegos.csv', 'text/csv')).toBe('compartido');
  expect(escritos).toEqual([['file://doc/exportes/riegos.csv', 'a;b', undefined]]);
  expect(Sharing.shareAsync).toHaveBeenCalledWith('file://doc/exportes/riegos.csv', {
    mimeType: 'text/csv',
    dialogTitle: 'riegos.csv',
  });
});

test('si no se puede compartir el archivo se comparte el texto', async () => {
  Sharing.shareAsync.mockRejectedValueOnce(new Error('no'));
  const share = jest.spyOn(Share, 'share').mockResolvedValue({});
  expect(await compartirTexto('hola', 'copia.json', 'application/json')).toBe('texto');
  expect(share).toHaveBeenCalledWith({ title: 'copia.json', message: 'hola' });
});

test('el nombre del pdf queda sin acentos ni simbolos', () => {
  expect(nombrePdf('Balance Primavera 2026!', '2026-12-03')).toBe('balance-primavera-2026-2026-12-03.pdf');
  expect(nombrePdf('Temporada de otono', '2026-12-03')).toBe('temporada-de-otono-2026-12-03.pdf');
  expect(nombrePdf('../../etc', 'x')).toBe('etc-x.pdf');
  expect(nombrePdf('***', 'x')).toBe('balance-x.pdf');
});

test('el pdf se guarda dentro de la app y se abre', async () => {
  expect(await descargarPdf('<p>hola</p>', 'b.pdf')).toBe('abierto');
  expect(Print.printToFileAsync).toHaveBeenCalledWith({ html: '<p>hola</p>', base64: true });
  expect(escritos).toEqual([['file://doc/informes/b.pdf', 'UERG', { encoding: 'base64' }]]);
});

test('si no hay visor de pdf se comparte', async () => {
  globalThis.sinVista = true;
  expect(await descargarPdf('<p>hola</p>', 'b.pdf')).toBe('compartido');
  expect(Sharing.shareAsync).toHaveBeenCalledWith(
    'file://doc/informes/b.pdf',
    expect.objectContaining({ mimeType: 'application/pdf' }),
  );
});

test('sin permiso no se lee la ubicacion', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
  await expect(ubicacionActual()).rejects.toThrow('Sin permiso de ubicación');
  expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
});

test('la ubicacion se redondea para no guardar el punto exacto', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 40.416775123, longitude: -3.703790456 } });
  Location.reverseGeocodeAsync.mockResolvedValue([{ city: 'Madrid' }]);
  expect(await ubicacionActual()).toEqual({ nombre: 'Madrid', latitud: 40.4168, longitud: -3.7038, gps: true });
  expect(Location.reverseGeocodeAsync).toHaveBeenCalledWith({ latitude: 40.4168, longitude: -3.7038 });
});

test('si no se sabe la ciudad se usa un nombre generico', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 1, longitude: 2 } });
  Location.reverseGeocodeAsync.mockRejectedValue(new Error('sin red'));
  expect((await ubicacionActual()).nombre).toBe('Mi ubicación');
  Location.reverseGeocodeAsync.mockResolvedValue([{ region: 'Andalucia' }]);
  expect((await ubicacionActual()).nombre).toBe('Andalucia');
});
