import { Text } from 'react-native';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { cambiosDe, conCambios, conPendientes, vacio } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';
import { idAuto } from '../src/riego';
import { fechaLocal } from '../src/util';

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
      if (metodo === 'POST') {
        if (servidor[tipo].some((x) => x.id === cuerpo.id)) throw new ErrorNube('Ya existe', 409);
        servidor[tipo] = [...servidor[tipo], cuerpo];
      }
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

test('las fotos sin subir no se guardan dos veces en el dispositivo y se mandan al volver la red', async () => {
  const nube = crearNube();
  nube.servidor.fotos = [];
  await montar(nube);
  await screen.findByText(/parcelas/);
  nube.red.caida = true;
  const datosFoto = 'data:image/jpeg;base64,/9j/' + 'A'.repeat(500);
  let id;
  await act(async () => (id = d.subirFoto(datosFoto)));
  await waitFor(async () => expect(await pendientes()).toHaveLength(1));
  expect(JSON.stringify(await pendientes())).not.toContain('AAAA');
  await screen.unmount();

  nube.red.caida = false;
  await montar(nube);
  await waitFor(() => expect(nube.servidor.fotos).toEqual([{ datos: datosFoto }]));
  expect(nube.llamadas).toContain('PUT /fotos/' + id);
  await waitFor(async () => expect(await pendientes()).toEqual([]));
});

test('si la copia de la foto no cabe, la foto viaja en la cola', async () => {
  const nube = crearNube();
  await montar(nube);
  await screen.findByText(/parcelas/);
  nube.red.caida = true;
  const guardar = AsyncStorage.setItem.getMockImplementation();
  AsyncStorage.setItem.mockImplementation((k, v) =>
    k.startsWith('huerto_foto_') ? Promise.reject(new Error('lleno')) : guardar(k, v),
  );
  await act(async () => d.subirFoto('data:image/jpeg;base64,/9j/BBBB'));
  await waitFor(async () => expect(JSON.stringify(await pendientes())).toContain('BBBB'));
  AsyncStorage.setItem.mockImplementation(guardar);
});

test('una foto quitada antes de subirse no atasca la cola', async () => {
  const nube = crearNube();
  await AsyncStorage.setItem(
    'huerto_pendientes_u1',
    JSON.stringify([
      { metodo: 'PUT', ruta: '/fotos/perdida', foto: 'perdida' },
      { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'Mesa' } },
    ]),
  );
  await montar(nube);
  expect(await screen.findByText('parcelas: Mesa')).toBeTruthy();
  expect(nube.llamadas).not.toContain('PUT /fotos/perdida');
});

test('cambiosDe y conCambios solo tocan lo que ha cambiado', () => {
  const cambios = cambiosDe({ a: 1, b: { x: 1 }, c: 3 }, { a: 1, b: { x: 2 }, d: 4 });
  expect(cambios).toEqual({ b: { x: 2 }, c: null, d: 4 });
  expect(conCambios({ a: 9, c: 3, z: 0 }, cambios)).toEqual({ a: 9, b: { x: 2 }, d: 4, z: 0 });
});

test('dos dispositivos cambian ajustes distintos y se quedan los dos', async () => {
  const nube = crearNube({ ajustes: { ciudad: { nombre: 'Sevilla' } } });
  await montar(nube);
  await screen.findByText(/parcelas/);
  nube.servidor.ajustes = { ciudad: { nombre: 'Granada' }, zona: 'frio' };
  nube.red.caida = true;
  await act(async () => d.guardarAjustes({ lluvias: { '2026-12-01': 5 } }));
  await act(async () => d.guardarAjustes({ clima: 'x' }));
  await waitFor(async () => expect(await pendientes()).toHaveLength(1));
  await screen.unmount();
  nube.red.caida = false;
  await montar(nube);
  await screen.findByText(/parcelas/);
  await waitFor(() =>
    expect(nube.servidor.ajustes).toEqual({
      ciudad: { nombre: 'Granada' },
      zona: 'frio',
      lluvias: { '2026-12-01': 5 },
      clima: 'x',
    }),
  );
  expect(d.datos.ajustes.ciudad.nombre).toBe('Granada');
});

describe('riegos automaticos desde dos dispositivos', () => {
  const hoy = fechaLocal();
  const goteo = { id: 'p1', nombre: 'Bancal', goteoAuto: 'si', goteoDesde: hoy, goteoMinutos: 10 };
  const id = idAuto('p1', hoy);

  async function abrirSinRed(nube) {
    await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify({ ...vacio, parcelas: [goteo] }));
    await AsyncStorage.setItem('huerto_al_dia_u1', '1');
    nube.red.caida = true;
    await montar(nube);
    await waitFor(() => expect(d.datos.riegos.map((r) => r.id)).toEqual([id]));
    await waitFor(() => expect(d.conexion.faltan).toBe(1));
    nube.red.caida = false;
    await act(async () => d.sincronizar());
  }

  test('no pisa el riego que ya se corrigio en el otro', async () => {
    const corregido = { id, parcelaId: 'p1', fecha: hoy, metodo: 'Goteo', minutos: 45, auto: 'si' };
    const nube = crearNube({ parcelas: [goteo], riegos: [corregido] });
    await abrirSinRed(nube);
    expect(nube.servidor.riegos).toEqual([corregido]);
    await waitFor(() => expect(d.datos.riegos).toEqual([corregido]));
  });

  test('lo sube si nadie lo habia apuntado', async () => {
    const nube = crearNube({ parcelas: [goteo] });
    await abrirSinRed(nube);
    expect(nube.servidor.riegos).toMatchObject([{ id, minutos: 10 }]);
  });

  test('si se corrige sin red antes de subirse, gana lo corregido', async () => {
    const nube = crearNube({ parcelas: [goteo] });
    await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify({ ...vacio, parcelas: [goteo] }));
    await AsyncStorage.setItem('huerto_al_dia_u1', '1');
    nube.red.caida = true;
    await montar(nube);
    await waitFor(() => expect(d.datos.riegos).toHaveLength(1));
    await act(async () => d.guardar('riegos', { ...d.datos.riegos[0], minutos: 30 }));
    nube.red.caida = false;
    await act(async () => d.sincronizar());
    expect(nube.servidor.riegos).toMatchObject([{ id, minutos: 30 }]);
  });
});
