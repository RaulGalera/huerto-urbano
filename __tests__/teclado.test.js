import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform, StyleSheet, Text } from 'react-native';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

const ALTO = 900;
const TECLADO = 600;

describe('en Android el teclado no tapa los botones', () => {
  const sistema = Platform.OS;

  beforeEach(() => {
    Platform.OS = 'android';
  });

  afterEach(() => {
    Platform.OS = sistema;
  });

  test('el pie de un formulario sube lo que ocupa el teclado y vuelve al cerrarlo', async () => {
    const Pagina = require('../src/componentes/Pagina').default;
    await render(
      <Pagina titulo="Nueva parcela" onCerrar={() => {}} pie={<Text>Guardar</Text>}>
        <Text>Nombre</Text>
      </Pagina>,
    );
    const caja = screen.getByTestId('evita-teclado');
    await fireEvent(caja, 'layout', {
      persist() {},
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: ALTO } },
    });
    await act(async () => {
      DeviceEventEmitter.emit('keyboardDidShow', {
        endCoordinates: { screenX: 0, screenY: TECLADO, width: 400, height: 300 },
      });
    });
    expect(StyleSheet.flatten(screen.getByTestId('evita-teclado').props.style).paddingBottom).toBe(ALTO - TECLADO);
    await act(async () => {
      DeviceEventEmitter.emit('keyboardDidHide', null);
    });
    expect(StyleSheet.flatten(screen.getByTestId('evita-teclado').props.style).paddingBottom).toBe(0);
  });
});
