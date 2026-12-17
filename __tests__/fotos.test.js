import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator } from 'expo-image-manipulator';
import {
  borrarFotoLocal,
  elegirFoto,
  esFotoValida,
  fotoEnMemoria,
  guardarFotoLocal,
  leerFotoLocal,
  mensajeFoto,
  NO_ES_FOTO,
  tamanoNuevo,
} from '../src/fotos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const mockSalida = { base64: '/9j/QUJD' };

const mockContexto = {
  resize: jest.fn(),
  renderAsync: jest.fn(async () => ({ saveAsync: jest.fn(async () => ({ base64: mockSalida.base64 })) })),
};

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn(() => mockContexto) },
  SaveFormat: { JPEG: 'jpeg' },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSalida.base64 = '/9j/QUJD';
});

test('las fotos grandes se reducen sin deformarse', () => {
  expect(tamanoNuevo(4000, 3000)).toEqual({ width: 1000 });
  expect(tamanoNuevo(3000, 4000)).toEqual({ height: 1000 });
  expect(tamanoNuevo(800, 600)).toBeNull();
  expect(tamanoNuevo(0, 0)).toBeNull();
});

test('elegir una foto la reduce y la devuelve en JPEG', async () => {
  ImagePicker.launchImageLibraryAsync.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://a.jpg', width: 4000, height: 3000 }],
  });
  expect(await elegirFoto()).toBe('data:image/jpeg;base64,/9j/QUJD');
  expect(ImageManipulator.manipulate).toHaveBeenCalledWith('file://a.jpg');
  expect(mockContexto.resize).toHaveBeenCalledWith({ width: 1000 });
});

test('si se cancela no devuelve nada', async () => {
  ImagePicker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });
  expect(await elegirFoto()).toBeNull();
});

test('sin permiso de camara da error y no la abre', async () => {
  ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });
  await expect(elegirFoto({ camara: true })).rejects.toThrow();
  expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
});

test('la camara pide permiso y usa recorte cuadrado para el perfil', async () => {
  ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
  ImagePicker.launchCameraAsync.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://b.jpg', width: 600, height: 600 }],
  });
  expect(await elegirFoto({ camara: true, cuadrada: true })).toContain('base64');
  expect(ImagePicker.launchCameraAsync.mock.calls[0][0].aspect).toEqual([1, 1]);
  expect(mockContexto.resize).not.toHaveBeenCalled();
});

test('las fotos se guardan en el movil y se pueden borrar', async () => {
  await guardarFotoLocal('f1', 'data:image/jpeg;base64,AAA');
  expect(fotoEnMemoria('f1')).toBe('data:image/jpeg;base64,AAA');
  expect(await AsyncStorage.getItem('huerto_foto_f1')).toBe('data:image/jpeg;base64,AAA');
  await borrarFotoLocal('f1');
  expect(fotoEnMemoria('f1')).toBeNull();
  expect(await leerFotoLocal('f1')).toBeNull();
});

test('si el movil esta lleno la foto sigue en memoria', async () => {
  const antes = AsyncStorage.setItem;
  AsyncStorage.setItem = jest.fn(async () => {
    throw new Error('lleno');
  });
  expect(await guardarFotoLocal('f2', 'x')).toBe(false);
  expect(await leerFotoLocal('f2')).toBe('x');
  AsyncStorage.setItem = antes;
});

test('solo se aceptan archivos que son fotos', () => {
  const ok = { uri: 'file://a.jpg', width: 10, height: 10 };
  expect(esFotoValida(ok)).toBe(true);
  expect(esFotoValida({ ...ok, type: 'image', mimeType: 'image/heic', fileName: 'IMG_1.HEIC' })).toBe(true);
  expect(esFotoValida({ ...ok, type: 'video' })).toBe(false);
  expect(esFotoValida({ ...ok, mimeType: 'image/svg+xml' })).toBe(false);
  expect(esFotoValida({ ...ok, mimeType: 'image/gif' })).toBe(false);
  expect(esFotoValida({ ...ok, mimeType: 'text/html' })).toBe(false);
  expect(esFotoValida({ ...ok, fileName: 'virus.exe' })).toBe(false);
  expect(esFotoValida({ uri: 'data:text/html;base64,PGI+', width: 10, height: 10 })).toBe(false);
  expect(esFotoValida({ uri: 'blob:x', width: 0, height: 0 })).toBe(false);
  expect(esFotoValida(null)).toBe(false);
});

test('si eligen algo que no es una foto se avisa y no se sube', async () => {
  ImagePicker.launchImageLibraryAsync.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://a.svg', width: 10, height: 10, mimeType: 'image/svg+xml' }],
  });
  const error = await elegirFoto().catch((e) => e);
  expect(error.code).toBe(NO_ES_FOTO);
  expect(ImageManipulator.manipulate).not.toHaveBeenCalled();
  expect(mensajeFoto(error, false)).toContain('Solo se pueden subir fotos');
  expect(mensajeFoto(new Error('x'), true)).toContain('cámara');
});

test('si al convertirla no sale un JPEG no se acepta', async () => {
  mockSalida.base64 = 'PHN2Zz4=';
  ImagePicker.launchImageLibraryAsync.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file://a.png', width: 10, height: 10 }],
  });
  await expect(elegirFoto()).rejects.toMatchObject({ code: NO_ES_FOTO });
});
