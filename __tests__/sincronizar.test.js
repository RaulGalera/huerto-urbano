import { Text } from 'react-native';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { conPendientes, DatosProvider, useDatos, vacio } from '../src/datos';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

function crearNube(datos = {}) {
  const servidor = { ...vacio, ...datos };
  const red = { caida: false, espera: {} };
  return {
    servidor,
    red,
    llamadas: [],
    async api(metodo, ruta, cuerpo) {
      this.llamadas.push(metodo + ' ' + ruta);
      const foto = JSON.parse(JSON.stringify(servidor));
      if (red.espera[metodo + ' ' + ruta]) await red.espera[metodo + ' ' + ruta];
      if (red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      if (ruta === '/yo/datos') return foto;
      const [, tipo, id] = ruta.split('/');
      if (tipo === 'ajustes') return (servidor.ajustes = cuerpo);
      if (metodo === 'PUT') servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
      if (metodo === 'DELETE') servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
      return cuerpo;
    },
  };
}

let d;
function Espia() {
  d = useDatos();
  return d.cargado ? <Text>parcelas: {d.datos.parcelas.map((p) => p.nombre).join(',')}</Text> : null;
}

function montar(nube, usuarioId = 'u1') {
  return render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId={usuarioId}>
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

const pendientes = async () => JSON.parse((await AsyncStorage.getItem('huerto_pendientes_u1')) || '[]');

test('conPendientes aplica encima de lo descargado lo que aun no se ha mandado', () => {
  const remotos = {
    ...vacio,
    parcelas: [{ id: 'p1' }, { id: 'p2' }],
    siembras: [{ id: 's1', parcelaId: 'p2', temporadaId: 't1' }],
    cosechas: [{ id: 'c1', siembraId: 's1' }],
    ajustes: { a: 1 },
  };
  const r = conPendientes(remotos, [
    { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'Nuevo' } },
    { metodo: 'DELETE', ruta: '/parcelas/p2' },
    { metodo: 'PUT', ruta: '/riegos/r1?huerto=x', cuerpo: { id: 'r1' } },
    { metodo: 'PUT', ruta: '/ajustes', cuerpo: { b: 2 } },
    { metodo: 'PUT', ruta: '/fotos/f1', cuerpo: { datos: 'x' } },
  ]);
  expect(r.parcelas).toEqual([{ id: 'p1', nombre: 'Nuevo' }]);
  expect([r.siembras, r.cosechas]).toEqual([[], []]);
  expect(r.riegos).toEqual([{ id: 'r1' }]);
  expect(r.ajustes).toEqual({ b: 2 });
  const importado = conPendientes(remotos, [
    { metodo: 'POST', ruta: '/importar', cuerpo: { parcelas: [{ id: 'p9' }], ajustes: {} } },
  ]);
  expect(importado.parcelas).toEqual([{ id: 'p9' }]);
  expect(importado.siembras).toEqual([]);
});

test('un cambio hecho con la red parada sigue ahi al volver a abrir la app', async () => {
  const nube = crearNube({ parcelas: [{ id: 'p0', nombre: 'Bancal' }] });
  await montar(nube);
  await screen.findByText('parcelas: Bancal');
  nube.red.espera['PUT /parcelas/p1'] = new Promise(() => {});
  await act(async () => d.guardar('parcelas', { id: 'p1', nombre: 'Mesa' }));
  await act(async () => d.guardar('parcelas', { id: 'p2', nombre: 'Maceta' }));
  await waitFor(async () => expect((await pendientes()).map((o) => o.ruta)).toEqual(['/parcelas/p1', '/parcelas/p2']));
  await screen.unmount();

  nube.red.espera = {};
  await montar(nube);
  expect(await screen.findByText('parcelas: Bancal,Mesa,Maceta')).toBeTruthy();
  expect(nube.servidor.parcelas).toHaveLength(3);
});
