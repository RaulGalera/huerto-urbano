import { act, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { CuentaContext } from '../src/contextoCuenta';
import { vacio } from '../src/modelo';
import { crearApiReal } from './ayuda/apiReal';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const local = {
  ...vacio,
  temporadas: [{ id: 't1', nombre: 'Otoño', inicio: '2026-09-01' }],
  parcelas: [{ id: 'p1', nombre: 'Bancal' }],
  siembras: [{ id: 's1', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-11-01' }],
  riegos: [
    { id: 'r1', parcelaId: 'p1', fecha: '2026-11-02' },
    { id: 'r2', parcelaId: 'p1', fecha: '2026-11-03', minutos: 'diez' },
  ],
  ajustes: { ciudad: { nombre: 'Madrid' } },
};

let d;
function Espia() {
  d = useDatos();
  return null;
}

function montar(nube) {
  return render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="ana">
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

beforeEach(() => AsyncStorage.clear());

test('si la nube no acepta un dato del huerto local, sube los demas y enseña el que falla', async () => {
  await AsyncStorage.setItem('huerto_datos_ana', JSON.stringify(local));
  const api = crearApiReal();
  await montar(api.nubeDe('ana'));
  await waitFor(() => expect(d.rechazos).toHaveLength(1));
  expect(d.rechazos[0].cuerpo.id).toBe('r2');
  const subido = await api.pedir('ana', 'GET', '/yo/datos');
  expect([subido.temporadas, subido.parcelas, subido.siembras]).toEqual([
    local.temporadas,
    local.parcelas,
    local.siembras,
  ]);
  expect(subido.riegos.map((r) => r.id)).toEqual(['r1']);
  await waitFor(async () =>
    expect((await api.pedir('ana', 'GET', '/yo/datos')).ajustes.ciudad).toEqual({ nombre: 'Madrid' }),
  );
  await act(async () => d.sincronizar());
  expect(d.datos.riegos.map((r) => r.id).sort()).toEqual(['r1', 'r2']);
});

test('si se corta la red a mitad de la subida no se pierde nada', async () => {
  await AsyncStorage.setItem('huerto_datos_ana', JSON.stringify(local));
  const api = crearApiReal();
  const nube = api.nubeDe('ana');
  const pedir = nube.api;
  let quedan = 5;
  nube.api = async (...a) => {
    nube.red.caida = quedan-- <= 0;
    return pedir(...a);
  };
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await montar(nube);
  await waitFor(() => expect(d.conexion.estado).toBe('sin-red'));
  expect(d.datos.riegos).toHaveLength(2);
  quedan = 100;
  await act(async () => d.sincronizar());
  const subido = await api.pedir('ana', 'GET', '/yo/datos');
  expect([subido.siembras.length, subido.riegos.length, d.datos.riegos.length]).toEqual([1, 1, 2]);
  console.warn.mockRestore();
});
