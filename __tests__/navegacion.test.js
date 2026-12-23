import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => {}),
  SchedulableTriggerInputTypes: {},
}));

describe('navegacion entre pestanas', () => {
  beforeEach(() => AsyncStorage.clear());

  async function entrar() {
    await render(<App />);
    await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'admin');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'admin123');
    await fireEvent.press(screen.getByText('Entrar'));
    await fireEvent.press(await screen.findByText('Saltar'));
  }

  test('volver a Parcelas desde otra pestana no abre el formulario', async () => {
    await entrar();
    await fireEvent.press(await screen.findByText('Crear mi parcela'));
    expect(await screen.findByText('Guardar')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Riegos' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Más' }));
    await fireEvent.press(await screen.findByLabelText('Parcelas'));
    expect(await screen.findByText(/Una parcela es el sitio donde cultivas/)).toBeTruthy();
    expect(screen.queryByText('Guardar')).toBeNull();
  });

  test('Sembrar sin parcela lleva a crearla y sigue con lo que falta', async () => {
    await entrar();
    await fireEvent.press(await screen.findByLabelText('Sembrar'));
    expect(await screen.findByText(/primero dinos dónde/)).toBeTruthy();
    expect(screen.queryByText('Guardar')).toBeNull();
    await fireEvent.press(screen.getByText('Crear mi parcela'));
    await fireEvent.changeText(await screen.findByLabelText('Nombre'), 'Terraza');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByText(/Crea la temporada y podrás apuntar/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Crear la temporada'));
    expect(await screen.findByText('Guardar')).toBeTruthy();
  });
});
