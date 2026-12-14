import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator } from 'expo-image-manipulator';
import { borrarFotoLocal, elegirFoto, fotoEnMemoria, guardarFotoLocal, leerFotoLocal, tamanoNuevo } from '../src/fotos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const mockContexto = {
  resize: jest.fn(),
  renderAsync: jest.fn(async () => ({ saveAsync: jest.fn(async () => ({ base64: 'QUJD' })) })),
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
  expect(await elegirFoto()).toBe('data:image/jpeg;base64,QUJD');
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
