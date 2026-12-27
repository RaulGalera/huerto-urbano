import { Alert } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { leer, montar } from './ayuda/montar';
import Perfil from '../src/pantallas/Perfil';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: false })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: false })),
  scheduleNotificationAsync: jest.fn(),
}));
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: {
    manipulate: jest.fn(() => ({
      resize: jest.fn(),
      renderAsync: jest.fn(async () => ({ saveAsync: jest.fn(async () => ({ base64: '/9j/QUJD' })) })),
    })),
  },
  SaveFormat: { JPEG: 'jpeg' },
}));

const vacio = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], ajustes: {} };
const ana = { usuario: 'ana', nombre: 'Ana', rol: 'usuario' };

async function usuarioGuardado() {
  return JSON.parse(await AsyncStorage.getItem('huerto_usuarios'))[0];
}

function foto() {
  return { canceled: false, assets: [{ uri: 'file://cara.jpg', width: 500, height: 500 }] };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

test('cambia el nombre y no deja dejarlo vacio', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  const campo = await screen.findByLabelText('Nombre');
  await fireEvent.changeText(campo, '   ');
  await fireEvent.press(screen.getByText('Guardar nombre'));
  expect(await screen.findByText('Rellena todos los campos')).toBeTruthy();
  await fireEvent.changeText(campo, ' Ana María ');
  await fireEvent.press(screen.getByText('Guardar nombre'));
  expect(await screen.findByText('Nombre guardado')).toBeTruthy();
  await waitFor(async () => expect((await usuarioGuardado()).nombre).toBe('Ana María'));
});

test('cambia la contrasena solo con la actual correcta', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.changeText(await screen.findByLabelText('Contraseña actual'), 'mala');
  await fireEvent.changeText(screen.getByLabelText('Contraseña nueva'), 'nueva12345');
  await fireEvent.press(screen.getByText('Guardar contraseña'));
  expect(await screen.findByText('La contraseña actual no es correcta')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Contraseña actual'), 'admin123');
  await fireEvent.changeText(screen.getByLabelText('Contraseña nueva'), 'corta');
  await fireEvent.press(screen.getByText('Guardar contraseña'));
  expect(await screen.findByText('La contraseña nueva debe tener al menos 10 caracteres y un número')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Contraseña nueva'), 'nueva12345');
  await fireEvent.press(screen.getByText('Guardar contraseña'));
  expect(await screen.findByText('Contraseña cambiada')).toBeTruthy();
  expect(screen.getByLabelText('Contraseña actual').props.value).toBe('');
});

test('guarda el modo, la apariencia y el tamano del texto', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Completo'));
  await fireEvent.press(screen.getByText('Oscuro'));
  await fireEvent.press(screen.getByText('Muy grande'));
  await waitFor(async () =>
    expect(await usuarioGuardado()).toMatchObject({ modo: 'completo', tema: 'oscuro', texto: 'enorme' }),
  );
});

test('el modo es lo primero que se puede cambiar y explica los dos', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  expect(await screen.findByText(/^Sencillo: .* Completo: /)).toBeTruthy();
  const titulos = screen.getAllByText(/^(Modo|Idioma) de la app$/).map((x) => x.props.children);
  expect(titulos).toEqual(['Modo de la app', 'Idioma de la app']);
});

test('busca la ciudad del huerto y la guarda', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({
      results: [
        { name: 'Valencia', admin1: 'Comunidad Valenciana', country: 'España', latitude: 39.47, longitude: -0.38 },
      ],
    }),
  }));
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  expect(await screen.findByText(/Madrid \(por defecto\)/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Ubicación del huerto'), 'valen');
  await fireEvent.press(screen.getByLabelText('Buscar'));
  await fireEvent.press(await screen.findByText(/^Valencia/));
  expect(await screen.findByText('Ubicación guardada: Valencia')).toBeTruthy();
  expect(leer().ajustes.ciudad).toMatchObject({ nombre: 'Valencia', latitud: 39.47 });
});

test('avisa si no encuentra la ciudad o no hay conexion', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({}) }));
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.changeText(await screen.findByLabelText('Ubicación del huerto'), 'zzzz');
  await fireEvent.press(screen.getByLabelText('Buscar'));
  expect(await screen.findByText('No se ha encontrado esa ciudad')).toBeTruthy();
  global.fetch = jest.fn(async () => ({ ok: false }));
  await fireEvent.press(screen.getByLabelText('Buscar'));
  expect(await screen.findByText('No se pudo buscar. Revisa la conexión.')).toBeTruthy();
});

test('guarda la ubicacion del GPS', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
  Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 41.65, longitude: -0.88 } });
  Location.reverseGeocodeAsync.mockRejectedValue(new Error('sin red'));
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Usar mi ubicación (GPS)'));
  expect(await screen.findByText('Ubicación guardada: Mi ubicación')).toBeTruthy();
  expect(screen.getByText(/Mi ubicación \(GPS\)/)).toBeTruthy();
});

test('pone y quita la foto de perfil', async () => {
  ImagePicker.launchImageLibraryAsync.mockResolvedValue(foto());
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Poner foto de perfil'));
  expect(await screen.findByText('Foto de perfil guardada')).toBeTruthy();
  const id = (await usuarioGuardado()).foto;
  expect(await AsyncStorage.getItem('huerto_foto_' + id)).toContain('QUJD');
  expect(screen.getByText('Cambiar foto de perfil')).toBeTruthy();
  await fireEvent.press(screen.getByText('Quitar foto'));
  expect(await screen.findByText('Foto de perfil quitada')).toBeTruthy();
  expect((await usuarioGuardado()).foto).toBe('');
  await waitFor(async () => expect(await AsyncStorage.getItem('huerto_foto_' + id)).toBeNull());
});

test('avisa si falla la camara', async () => {
  ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Hacer foto'));
  expect(await screen.findByText('No se pudo usar la cámara. Revisa el permiso.')).toBeTruthy();
});

test('enseña la privacidad y el aviso legal', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Privacidad y aviso legal'));
  expect(await screen.findByText('Política de privacidad')).toBeTruthy();
});

test('borrar la cuenta pide la contrasena', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => {
    botones.find((b) => b.style === 'destructive').onPress();
  });
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.changeText(await screen.findByLabelText('Contraseña'), 'mala');
  await fireEvent.press(screen.getByText('Borrar mi cuenta'));
  expect(await screen.findByText('La contraseña actual no es correcta')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'admin123');
  await fireEvent.press(screen.getByText('Borrar mi cuenta'));
  await waitFor(() => expect(screen.queryByText('Mi cuenta')).toBeNull());
  expect(await AsyncStorage.getItem('huerto_usuarios')).toBeNull();
  expect(await AsyncStorage.getItem('huerto_datos_u1')).toBeNull();
});

test('se puede elegir el clima a mano y volver al automatico', async () => {
  await montar(<Perfil onCerrar={() => {}} />, vacio, ana);
  await fireEvent.press(await screen.findByText('Cálido'));
  expect(leer().ajustes.zona).toBe('calida');
  expect(screen.getByText(/Ahora: clima cálido/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Automático'));
  expect(leer().ajustes.zona).toBeNull();
});
