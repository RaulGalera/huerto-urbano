import { Text } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, hoy, useDatos } from '../src/datos';
import { vacio } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

let d;
function Espia() {
  d = useDatos();
  return <Text>hoy es {hoy()}</Text>;
}

afterEach(() => jest.useRealTimers());

test('con la app abierta, al cambiar de dia y de año se actualiza la pantalla y se apunta el goteo', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 31, 23, 58) });
  await AsyncStorage.setItem(
    'huerto_datos_u1',
    JSON.stringify({
      ...vacio,
      parcelas: [{ id: 'p1', nombre: 'Bancal', goteoAuto: 'si', goteoDesde: '2026-12-30', goteoMinutos: 10 }],
    }),
  );
  await render(
    <CuentaContext.Provider value={{ nube: null, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
  await act(async () => jest.advanceTimersByTimeAsync(1000));
  expect(d.datos.riegos.map((r) => r.fecha)).toEqual(['2026-12-30', '2026-12-31']);
  expect(screen.getByText('hoy es 2026-12-31')).toBeTruthy();
  await act(async () => jest.advanceTimersByTimeAsync(180000));
  expect(screen.getByText('hoy es 2027-01-01')).toBeTruthy();
  expect(d.datos.riegos.map((r) => r.fecha)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
});
