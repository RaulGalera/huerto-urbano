import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as N from 'expo-notifications';
import { montar } from './ayuda/montar';
import { CuentaContext } from '../src/contextoCuenta';
import { vacio } from '../src/modelo';
import TarjetaAvisos from '../src/pantallas/perfil/TarjetaAvisos';
import TarjetaPrivacidad from '../src/pantallas/perfil/TarjetaPrivacidad';
import TarjetaPrueba from '../src/pantallas/perfil/TarjetaPrueba';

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
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: jest.fn(),
}));

let responder;
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  responder = 'destructive';
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => {
    const boton = botones.find((b) => b.style === responder);
    if (boton.onPress) boton.onPress();
  });
});

const guardado = async () => JSON.parse(await AsyncStorage.getItem('huerto_usuarios'))[0];

function conCuenta(cuenta, hijo) {
  return render(<CuentaContext.Provider value={cuenta}>{hijo}</CuentaContext.Provider>);
}

test('los avisos se activan con permiso, se prueban y se quitan', async () => {
  await montar(<TarjetaAvisos />, vacio);
  await fireEvent.press(await screen.findByText('Activados'));
  await fireEvent.press(await screen.findByText('Probar aviso'));
  expect(await screen.findByText('Te llegará un aviso en unos segundos.')).toBeTruthy();
  expect(N.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect((await guardado()).avisos).toBe(true);
  await fireEvent.press(screen.getByText('Desactivados'));
  await waitFor(() => expect(screen.queryByText('Probar aviso')).toBeNull());
  expect((await guardado()).avisos).toBe(false);
});

test('sin permiso los avisos siguen quitados y se explica', async () => {
  N.requestPermissionsAsync.mockResolvedValueOnce({ granted: false });
  await montar(<TarjetaAvisos />, vacio);
  await fireEvent.press(await screen.findByText('Activados'));
  expect(await screen.findByText(/Sin permiso para mostrar avisos/)).toBeTruthy();
  expect((await guardado()).avisos).toBeUndefined();
});

test('si el movil falla al activar los avisos se dice', async () => {
  N.requestPermissionsAsync.mockRejectedValueOnce(new Error('no disponible'));
  await montar(<TarjetaAvisos />, vacio);
  await fireEvent.press(await screen.findByText('Activados'));
  expect(await screen.findByText('No se pudieron activar los avisos. no disponible')).toBeTruthy();
});

test('los ODS se abren desde Más y no se repiten en la cuenta', async () => {
  await conCuenta({ usuario: { id: 'u1' } }, <TarjetaPrivacidad onBorrada={() => {}} />);
  expect(screen.getByText('Privacidad y aviso legal')).toBeTruthy();
  expect(screen.queryByText('Huerto Urbano y los ODS')).toBeNull();
});

test('borrar la cuenta no hace nada si se cancela', async () => {
  responder = 'cancel';
  const cuenta = { usuario: { id: 'u1' }, borrarMiCuenta: jest.fn() };
  await conCuenta(cuenta, <TarjetaPrivacidad onBorrada={() => {}} />);
  await fireEvent.press(screen.getByText('Borrar mi cuenta'));
  expect(cuenta.borrarMiCuenta).not.toHaveBeenCalled();
});

test('con Google no pide contrasena y avisa de lo que se borra', async () => {
  const cuenta = { usuario: { id: 'u1', proveedor: 'google' }, borrarMiCuenta: jest.fn(async () => null) };
  const onBorrada = jest.fn();
  await conCuenta(cuenta, <TarjetaPrivacidad onBorrada={onBorrada} />);
  expect(screen.queryByLabelText('Contraseña')).toBeNull();
  expect(screen.getByText(/no tu cuenta de Google/)).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByText('Borrar mi cuenta')));
  expect(onBorrada).toHaveBeenCalledTimes(1);
});

test('sin cuenta se puede crear una o borrar lo apuntado, con aviso', async () => {
  const cuenta = { pedirCuenta: jest.fn(), borrarMiCuenta: jest.fn() };
  const onBorrada = jest.fn();
  await conCuenta(cuenta, <TarjetaPrueba onBorrada={onBorrada} />);
  await fireEvent.press(screen.getByText('Crear cuenta'));
  expect(cuenta.pedirCuenta).toHaveBeenCalledTimes(1);
  responder = 'cancel';
  await fireEvent.press(screen.getByText('Borrar lo que he apuntado'));
  expect(cuenta.borrarMiCuenta).not.toHaveBeenCalled();
  responder = 'destructive';
  await fireEvent.press(screen.getByText('Borrar lo que he apuntado'));
  expect(cuenta.borrarMiCuenta).toHaveBeenCalledTimes(1);
  expect(onBorrada).toHaveBeenCalledTimes(1);
});
