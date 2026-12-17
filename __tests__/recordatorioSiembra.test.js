import { render, screen } from '@testing-library/react-native';
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/datos', () => ({
  hoy: () => '2026-02-05',
  useDatos: () => ({
    datos: {
      temporadas: [],
      parcelas: [{ id: 'p', nombre: 'Bancal' }],
      siembras: [{ id: 's', cultivo: 'Tomate', fecha: '2026-02-02', parcelaId: 'p' }],
      riegos: [],
      cosechas: [],
      ajustes: {},
    },
    guardar: () => {},
  }),
}));
jest.mock('../src/cuenta', () => ({ useCuenta: () => ({ usuario: { nombre: 'X' }, esAdmin: false }) }));
import Inicio from '../src/pantallas/Inicio';
test('el inicio recuerda los cultivos que empiezan a sembrarse este mes', async () => {
  await render(<Inicio onIr={() => {}} onPerfil={() => {}} />);
  expect(screen.getByText('Empieza la época de sembrar')).toBeTruthy();
  expect(screen.getByText('Ya puedes sembrar: acelga, espinaca, patata y 3 más.')).toBeTruthy();
});
