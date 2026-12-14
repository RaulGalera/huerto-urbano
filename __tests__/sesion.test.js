import AsyncStorage from '@react-native-async-storage/async-storage';
import { crearAlmacenSesion } from '../src/sesion';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function seguroFalso() {
  const datos = new Map();
  return {
    datos,
    getItemAsync: async (k) => (datos.has(k) ? datos.get(k) : null),
    setItemAsync: async (k, v) => void datos.set(k, v),
    deleteItemAsync: async (k) => void datos.delete(k),
  };
}

beforeEach(() => AsyncStorage.clear());

test('en el movil la sesion va al almacen seguro y no a AsyncStorage', async () => {
  const seguro = seguroFalso();
  const a = crearAlmacenSesion('huerto_nube_sesion', { web: false, seguro });
  await a.guardar('{"token":"t"}');
  expect(seguro.datos.get('huerto_nube_sesion')).toBe('{"token":"t"}');
  expect(await AsyncStorage.getItem('huerto_nube_sesion')).toBe(null);
  expect(await a.leer()).toBe('{"token":"t"}');
  await a.guardar(null);
  expect(await a.leer()).toBe(null);
});

test('una sesion antigua de AsyncStorage se mueve al almacen seguro', async () => {
  const seguro = seguroFalso();
  await AsyncStorage.setItem('huerto_nube_sesion', 'vieja');
  const a = crearAlmacenSesion('huerto_nube_sesion', { web: false, seguro });
  expect(await a.leer()).toBe('vieja');
  expect(seguro.datos.get('huerto_nube_sesion')).toBe('vieja');
  expect(await AsyncStorage.getItem('huerto_nube_sesion')).toBe(null);
});

test('en web se usa AsyncStorage', async () => {
  const a = crearAlmacenSesion('huerto_nube_sesion', { web: true, seguro: seguroFalso() });
  await a.guardar('x');
  expect(await AsyncStorage.getItem('huerto_nube_sesion')).toBe('x');
  expect(await a.leer()).toBe('x');
  await a.guardar(null);
  expect(await AsyncStorage.getItem('huerto_nube_sesion')).toBe(null);
});
