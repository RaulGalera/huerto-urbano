import { render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('expo-navigation-bar', () => {
  const { Text } = require('react-native');
  return { NavigationBar: ({ style }) => <Text testID="barra-sistema">{style}</Text> };
});

const invitado = (tema) =>
  JSON.stringify({
    id: 'invitado',
    rol: 'usuario',
    invitado: true,
    idioma: 'es',
    activo: true,
    bienvenida: true,
    tema,
  });

test.each([
  ['claro', 'dark'],
  ['oscuro', 'light'],
])('con el tema %s los botones del sistema van en %s', async (tema, estilo) => {
  await AsyncStorage.setItem('huerto_invitado', invitado(tema));
  await render(<App />);
  await screen.findByText('Crear mi parcela');
  expect(screen.getByTestId('barra-sistema').props.children).toBe(estilo);
});
