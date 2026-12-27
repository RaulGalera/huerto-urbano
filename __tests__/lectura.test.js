import { Text } from 'react-native';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { vacio } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';
import { CuentaLocalProvider } from '../src/cuenta';
import { leerJson, leerTexto } from '../src/lectura';
import { borrarDatosLocales } from '../src/limpiar';
import AvisoConexion from '../src/componentes/AvisoConexion';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const CLAVE = 'huerto_datos_u1';
const bancal = { id: 'p1', nombre: 'Bancal' };
const leerDeVerdad = AsyncStorage.getItem.getMockImplementation();

beforeEach(async () => {
  AsyncStorage.getItem.mockImplementation(leerDeVerdad);
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => console.warn.mockRestore());

function romper(clave, veces) {
  let quedan = veces;
  AsyncStorage.getItem.mockImplementation(async (c, ...resto) => {
    if (c === clave && quedan-- > 0) throw new Error('disco ocupado');
    return leerDeVerdad(c, ...resto);
  });
}

let d;
function Espia() {
  d = useDatos();
  if (!d.cargado) return <Text>cargando</Text>;
  return (
    <>
      <AvisoConexion />
      <Text>parcelas: {d.datos.parcelas.map((p) => p.nombre).join(',')}</Text>
    </>
  );
}

function montar(nube = null) {
  return render(
    <CuentaContext.Provider value={{ nube, salir: () => {}, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

test('leerTexto insiste si la lectura falla y acaba lanzando el error', async () => {
  await AsyncStorage.setItem('x', 'hola');
  romper('x', 2);
  expect(await leerTexto('x', 1)).toBe('hola');
  romper('x', 3);
  await expect(leerTexto('x', 1)).rejects.toThrow('disco ocupado');
});

test('leerJson aparta lo que no se entiende en lugar de perderlo', async () => {
  await AsyncStorage.setItem('x', '{"a":1');
  expect(await leerJson('x', [])).toEqual([]);
  expect(await AsyncStorage.getItem('x_danado')).toBe('{"a":1');
  expect(await leerJson('no-esta', {})).toEqual({});
});

test('un archivo dañado se guarda aparte antes de empezar de cero', async () => {
  const roto = JSON.stringify({ ...vacio, parcelas: [bancal] }).slice(0, -5);
  await AsyncStorage.setItem(CLAVE, roto);
  await montar();
  await screen.findByText('parcelas:');
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Mesa' }));
  await waitFor(async () => expect(JSON.parse(await AsyncStorage.getItem(CLAVE)).parcelas).toHaveLength(1));
  expect(await AsyncStorage.getItem(CLAVE + '_danado')).toBe(roto);
});

test('si el dispositivo no deja leer, avisa y no pisa lo que habia', async () => {
  const antes = JSON.stringify({ ...vacio, parcelas: [bancal] });
  await AsyncStorage.setItem(CLAVE, antes);
  romper(CLAVE, 5);
  await montar();
  expect(await screen.findByText(/No se han podido leer tus datos/)).toBeTruthy();
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Mesa' }));
  AsyncStorage.getItem.mockImplementation(leerDeVerdad);
  expect(await AsyncStorage.getItem(CLAVE)).toBe(antes);
});

test('con cuenta, unos datos locales dañados se bajan otra vez de la nube', async () => {
  await AsyncStorage.setItem(CLAVE, '{{');
  await AsyncStorage.setItem('huerto_rechazados_u1', 'nada');
  const nube = { api: jest.fn(async () => ({ ...vacio, parcelas: [bancal] })) };
  await montar(nube);
  expect(await screen.findByText('parcelas: Bancal')).toBeTruthy();
  await waitFor(async () => expect(JSON.parse(await AsyncStorage.getItem(CLAVE)).parcelas).toEqual([bancal]));
});

test('borrar los datos de una cuenta borra tambien las copias apartadas', async () => {
  await AsyncStorage.setItem(CLAVE + '_danado', '{{');
  await AsyncStorage.setItem('huerto_datos_u2_danado', '{{');
  await borrarDatosLocales('u1');
  expect(await AsyncStorage.getAllKeys()).toEqual(['huerto_datos_u2_danado']);
});

test('una lista de usuarios dañada no se pierde del todo', async () => {
  await AsyncStorage.setItem('huerto_usuarios', '[{"id":');
  await render(
    <CuentaLocalProvider>
      <Text>dentro</Text>
    </CuentaLocalProvider>,
  );
  await waitFor(async () => expect(await AsyncStorage.getItem('huerto_usuarios_danado')).toBe('[{"id":'));
});

test('una cola de cambios dañada se aparta y lo nuevo se sigue mandando', async () => {
  const cola = 'huerto_pendientes_u1';
  await AsyncStorage.setItem(cola, '[{"metodo":"PUT","ruta":"/parcelas/p9"');
  const nube = { api: jest.fn(async () => ({ ...vacio, parcelas: [bancal] })) };
  await montar(nube);
  expect(await screen.findByText('parcelas: Bancal')).toBeTruthy();
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Mesa' }));
  expect(nube.api).toHaveBeenCalledWith('PUT', '/parcelas/p2', { id: 'p2', nombre: 'Mesa' });
  expect(await AsyncStorage.getItem(cola + '_danado')).toContain('/parcelas/p9');
  await waitFor(async () => expect(await AsyncStorage.getItem(cola)).toBe('[]'));
});
