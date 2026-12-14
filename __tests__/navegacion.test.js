import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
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

  test('volver a Cosechas desde otra pestana no abre el formulario', async () => {
    await render(<App />);
    await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'admin');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'admin123');
    await fireEvent.press(screen.getByText('Entrar'));
    await fireEvent.press(await screen.findByText('Saltar'));
    await fireEvent.press(await screen.findByLabelText('Cosechar'));
    expect(await screen.findByText('Guardar')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Riegos' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Cosechas' }));
    expect(screen.queryByText('Guardar')).toBeNull();
  });
});
