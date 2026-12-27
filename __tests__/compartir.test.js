import { Alert, Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { claveDatos } from '../src/copiaLocal';
import { conRechazados } from '../src/modelo';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';
import {
  codigoValido,
  conHuerto,
  crearCompartir,
  CLAVE_ABIERTO,
  HuertoActivo,
  limpiarCodigo,
  puedeCambiar,
  verCodigo,
} from '../src/compartir';
import { borrarDatosLocales, olvidarHuertosSinAcceso } from '../src/limpiar';
import Compartir from '../src/pantallas/Compartir';
import CabeceraHuerto from '../src/componentes/CabeceraHuerto';
import AvisoHuerto from '../src/componentes/AvisoHuerto';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const ANA = { id: 'ana', nombre: 'Ana' };

test('ayudas del huerto compartido', () => {
  expect(conHuerto('/riegos/r1', null)).toBe('/riegos/r1');
  expect(conHuerto('/riegos/r1', ANA)).toBe('/riegos/r1?huerto=ana');
  expect(conHuerto('/yo/datos', { id: 'a b' })).toBe('/yo/datos?huerto=a%20b');
  expect(puedeCambiar(null, 'parcelas')).toBe(true);
  expect(puedeCambiar(ANA, 'parcelas')).toBe(false);
  expect(puedeCambiar(ANA, 'temporadas')).toBe(false);
  expect(puedeCambiar(ANA, 'riegos')).toBe(true);
  expect(limpiarCodigo(' abcd-2345 ')).toBe('ABCD2345');
  expect(codigoValido('abcd-2345')).toBe(true);
  expect(codigoValido('ABCD234O')).toBe(false);
  expect(codigoValido('<script>')).toBe(false);
  expect(codigoValido('')).toBe(false);
  expect(verCodigo('ABCD2345')).toBe('ABCD-2345');
});

test('las llamadas a la API de compartir', async () => {
  const llamadas = [];
  const api = crearCompartir({ api: async (...a) => llamadas.push(a) });
  await api.leer();
  await api.invitar();
  await api.quitarInvitacion();
  await api.unirse('abcd-2345');
  await api.sacar('luis');
  await api.salir('ana');
  expect(llamadas).toEqual([
    ['GET', '/compartir'],
    ['POST', '/compartir/invitacion'],
    ['DELETE', '/compartir/invitacion'],
    ['POST', '/compartir/unirse', { codigo: 'ABCD2345' }],
    ['DELETE', '/compartir/miembros/luis'],
    ['DELETE', '/compartir/huertos/ana'],
  ]);
});

test('lo rechazado en un huerto compartido se reconoce aunque la ruta lleve el huerto', () => {
  const r = conRechazados({ riegos: [] }, [
    { metodo: 'PUT', ruta: '/riegos/r1?huerto=ana', cuerpo: { id: 'r1', parcelaId: 'p1' } },
  ]);
  expect(r.riegos).toEqual([{ id: 'r1', parcelaId: 'p1' }]);
});

function crearNube(servidor) {
  const nube = {
    llamadas: [],
    sinAcceso: false,
    mio: { parcelas: [], ajustes: {} },
    async api(metodo, ruta, cuerpo) {
      nube.llamadas.push([metodo, ruta]);
      if (ruta.includes('huerto=') && nube.sinAcceso) throw new ErrorNube('No tienes acceso a ese huerto', 403);
      if (ruta === '/yo/datos?huerto=ana') return JSON.parse(JSON.stringify(servidor));
      if (ruta === '/yo/datos') return nube.mio;
      if (ruta === '/importar') nube.mio = cuerpo;
      if (ruta === '/compartir') return JSON.parse(JSON.stringify(nube.compartir));
      if (ruta === '/compartir/unirse') {
        if (cuerpo.codigo !== 'ABCD2345') throw new ErrorNube('El código no existe o ha caducado', 404);
        nube.compartir.huertos = [{ ...ANA, desde: '2026-12-01T10:00:00.000Z' }];
        return nube.compartir.huertos[0];
      }
      if (ruta === '/compartir/invitacion' && metodo === 'POST') {
        nube.compartir.invitacion = { codigo: 'WXYZ6789', caduca: '2026-12-24T10:00:00.000Z' };
        return nube.compartir.invitacion;
      }
      if (ruta.startsWith('/compartir/miembros/')) nube.compartir.miembros = [];
      return cuerpo;
    },
  };
  nube.compartir = { invitacion: null, miembros: [], huertos: [] };
  return nube;
}

let acciones;
function Datos() {
  const { datos, guardar, borrar, cargado, huerto } = useDatos();
  acciones = { guardar, borrar };
  if (!cargado) return null;
  return (
    <>
      <AvisoHuerto />
      <CabeceraHuerto onPerfil={() => {}} />
      <Text>{(huerto ? huerto.nombre : 'mio') + ' ' + datos.parcelas.length + ' parcelas'}</Text>
      <Text>{datos.riegos.length} riegos</Text>
    </>
  );
}

function montar(nube, inicial = null) {
  let elegirFuera;
  const r = render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'luis' } }}>
      <HuertoActivo>
        {(huerto, elegir) => {
          elegirFuera = elegir;
          return (
            <DatosProvider
              key={huerto ? huerto.id : 'mio'}
              usuarioId="u1"
              huerto={huerto}
              onSinAcceso={() => elegir(null)}
            >
              <Datos />
            </DatosProvider>
          );
        }}
      </HuertoActivo>
    </CuentaContext.Provider>,
  );
  return r.then(async () => {
    if (inicial) await act(async () => elegirFuera(inicial));
  });
}

const servidor = {
  temporadas: [{ id: 't1', nombre: 'Primavera', inicio: '2026-03-01' }],
  parcelas: [{ id: 'p1', nombre: 'Comunitario' }],
  siembras: [],
  riegos: [],
  cosechas: [],
  plagas: [],
  perfil: null,
  ajustes: {},
};

test('en el huerto de otra persona se leen sus datos y se apunta con su id', async () => {
  const nube = crearNube(servidor);
  await AsyncStorage.setItem(claveDatos('u1'), JSON.stringify({ parcelas: [{ id: 'x', nombre: 'Mia' }] }));
  await montar(nube, ANA);
  expect(await screen.findByText('Ana 1 parcelas')).toBeTruthy();
  expect(screen.getByText(/Estás en el huerto de/)).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Huerto de Ana' })).toBeTruthy();
  await act(async () => acciones.guardar('riegos', { id: 'r1', parcelaId: 'p1', fecha: '2026-12-01' }));
  await act(async () => acciones.guardar('parcelas', { id: 'p2', nombre: 'No' }));
  await act(async () => acciones.borrar('parcelas', 'p1'));
  expect(screen.getByText('Ana 1 parcelas')).toBeTruthy();
  expect(screen.getByText('1 riegos')).toBeTruthy();
  await waitFor(() => expect(nube.llamadas).toContainEqual(['PUT', '/riegos/r1?huerto=ana']));
  const ajenas = nube.llamadas.filter(([, r]) => r.includes('huerto='));
  expect(ajenas).toEqual([
    ['GET', '/yo/datos?huerto=ana'],
    ['PUT', '/riegos/r1?huerto=ana'],
  ]);
  expect(JSON.parse(await AsyncStorage.getItem(claveDatos('u1'))).parcelas[0].nombre).toBe('Mia');
  expect(JSON.parse(await AsyncStorage.getItem(claveDatos('u1') + '_h_ana')).riegos).toHaveLength(1);
  await act(async () => {
    await fireEvent.press(screen.getByText('Volver a mi huerto'));
  });
  expect(await screen.findByText('mio 1 parcelas')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Mi huerto' })).toBeTruthy();
});

test('si te han sacado del huerto vuelves al tuyo', async () => {
  const nube = crearNube(servidor);
  nube.sinAcceso = true;
  await AsyncStorage.setItem(claveDatos('u1') + '_h_ana', JSON.stringify({ parcelas: servidor.parcelas }));
  await montar(nube, ANA);
  expect(await screen.findByText('mio 0 parcelas')).toBeTruthy();
  expect(await AsyncStorage.getItem(claveDatos('u1') + '_h_ana')).toBe(null);
});

test('la pantalla crea el código, saca a alguien y se une a otro huerto', async () => {
  const nube = crearNube(servidor);
  nube.compartir.miembros = [{ id: 'eva', nombre: 'Eva', desde: '2026-12-02T10:00:00.000Z' }];
  const cerrar = jest.fn();
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => botones[1].onPress());
  await render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'luis' } }}>
      <HuertoActivo>
        {(huerto) => (
          <>
            <Text>{huerto ? 'en ' + huerto.nombre : 'en el mio'}</Text>
            <Compartir onCerrar={cerrar} />
          </>
        )}
      </HuertoActivo>
    </CuentaContext.Provider>,
  );
  expect(await screen.findByText('Eva')).toBeTruthy();
  expect(screen.getByText('No estás en el huerto de nadie.')).toBeTruthy();
  await act(async () => {
    await fireEvent.press(screen.getByText('Crear código'));
  });
  expect(await screen.findByText('WXYZ-6789')).toBeTruthy();
  expect(screen.getByText(/Caduca el/)).toBeTruthy();
  await act(async () => {
    await fireEvent.press(screen.getByText('Sacar'));
  });
  expect(await screen.findByText('Todavía no hay nadie más.')).toBeTruthy();

  await act(async () => {
    await fireEvent.changeText(screen.getByLabelText('Código que te han pasado'), 'xx');
  });
  await act(async () => {
    await fireEvent.press(screen.getByText('Unirme'));
  });
  expect(screen.getByText(/El código tiene 8 letras/)).toBeTruthy();
  await act(async () => {
    await fireEvent.changeText(screen.getByLabelText('Código que te han pasado'), 'zzzz-2222');
  });
  await act(async () => {
    await fireEvent.press(screen.getByText('Unirme'));
  });
  expect(await screen.findByText('El código no existe o ha caducado')).toBeTruthy();
  await act(async () => {
    await fireEvent.changeText(screen.getByLabelText('Código que te han pasado'), 'abcd-2345');
  });
  await act(async () => {
    await fireEvent.press(screen.getByText('Unirme'));
  });
  expect(await screen.findByText('en Ana')).toBeTruthy();
  expect(cerrar).toHaveBeenCalled();
});

test('sin nube se explica que hace falta una cuenta en la nube', async () => {
  await render(
    <CuentaContext.Provider value={{ nube: null, usuario: { usuario: 'luis' } }}>
      <HuertoActivo>{() => <Compartir onCerrar={() => {}} />}</HuertoActivo>
    </CuentaContext.Provider>,
  );
  expect(screen.getByText('Para compartir el huerto tienes que entrar con una cuenta en la nube.')).toBeTruthy();
});

test('si te sacan mientras lo tienes abierto, apuntar algo te devuelve al tuyo y borra la copia', async () => {
  const nube = crearNube({ parcelas: [{ id: 'p1', nombre: 'Bancal' }], riegos: [], ajustes: {} });
  await montar(nube, ANA);
  await screen.findByText('Ana 1 parcelas');
  nube.sinAcceso = true;
  await act(async () => acciones.guardar('riegos', { id: 'r1', parcelaId: 'p1', fecha: '2026-12-01' }));
  expect(await screen.findByText('mio 0 parcelas')).toBeTruthy();
  await waitFor(async () => expect((await AsyncStorage.getAllKeys()).filter((c) => c.includes('_h_ana'))).toEqual([]));
});

test('olvidarHuertosSinAcceso borra solo los huertos en los que ya no estas', async () => {
  await AsyncStorage.multiSet([
    ['huerto_datos_u1', '{}'],
    ['huerto_datos_u1_h_ana', '{}'],
    ['huerto_al_dia_u1_h_ana', '1'],
    ['huerto_datos_u1_h_eva', '{}'],
    ['huerto_datos_u2_h_ana', '{}'],
  ]);
  await olvidarHuertosSinAcceso('u1', ['eva']);
  expect((await AsyncStorage.getAllKeys()).sort()).toEqual([
    'huerto_datos_u1',
    'huerto_datos_u1_h_eva',
    'huerto_datos_u2_h_ana',
  ]);
});

function Abierto({ usuarioId }) {
  return (
    <HuertoActivo usuarioId={usuarioId}>
      {(huerto, elegir) => (
        <>
          <Text>{huerto ? 'En el de ' + huerto.nombre : 'En el mio'}</Text>
          <Text onPress={() => elegir(ANA)}>Abrir</Text>
          <Text onPress={() => elegir(null)}>Volver</Text>
        </>
      )}
    </HuertoActivo>
  );
}

test('al volver a entrar se abre el huerto compartido en el que estabas', async () => {
  const { unmount } = await render(<Abierto usuarioId="u1" />);
  await fireEvent.press(await screen.findByText('Abrir'));
  expect(screen.getByText('En el de Ana')).toBeTruthy();
  await unmount();
  const otra = await render(<Abierto usuarioId="u1" />);
  expect(await screen.findByText('En el de Ana')).toBeTruthy();
  await fireEvent.press(screen.getByText('Volver'));
  await otra.unmount();
  await render(<Abierto usuarioId="u1" />);
  expect(await screen.findByText('En el mio')).toBeTruthy();
});

test('el huerto abierto es de cada cuenta y se olvida al borrar sus datos', async () => {
  await AsyncStorage.setItem(CLAVE_ABIERTO + 'u1', JSON.stringify(ANA));
  const { unmount } = await render(<Abierto usuarioId="u2" />);
  expect(await screen.findByText('En el mio')).toBeTruthy();
  await unmount();
  await borrarDatosLocales('u1');
  expect(await AsyncStorage.getItem(CLAVE_ABIERTO + 'u1')).toBeNull();
});

test('si lo guardado del huerto abierto esta roto se entra en el tuyo', async () => {
  await AsyncStorage.setItem(CLAVE_ABIERTO + 'u1', '{"id":3');
  await render(<Abierto usuarioId="u1" />);
  expect(await screen.findByText('En el mio')).toBeTruthy();
});

async function abrirCompartir(nube, onCerrar = () => {}) {
  await AsyncStorage.setItem(CLAVE_ABIERTO + 'u1', JSON.stringify(ANA));
  await render(
    <CuentaContext.Provider value={{ nube, usuario: { id: 'u1', usuario: 'luis' } }}>
      <HuertoActivo usuarioId="u1">
        {(huerto) => (
          <>
            <Text>{huerto ? 'En el de ' + huerto.nombre : 'En el mio'}</Text>
            <Compartir onCerrar={onCerrar} />
          </>
        )}
      </HuertoActivo>
    </CuentaContext.Provider>,
  );
}

test('si quien comparte el huerto cambia de nombre se ve el nuevo', async () => {
  const nube = crearNube(servidor);
  nube.compartir.huertos = [{ id: 'ana', nombre: 'Ana María', desde: '2026-12-01T10:00:00.000Z' }];
  await abrirCompartir(nube);
  expect(await screen.findByText('En el de Ana María')).toBeTruthy();
  await waitFor(async () =>
    expect(JSON.parse(await AsyncStorage.getItem(CLAVE_ABIERTO + 'u1')).nombre).toBe('Ana María'),
  );
});

test('salir de un huerto compartido vuelve al tuyo y borra la copia del móvil', async () => {
  const nube = crearNube(servidor);
  nube.compartir.huertos = [{ ...ANA, desde: '2026-12-01T10:00:00.000Z' }];
  const api = nube.api;
  nube.api = async (metodo, ruta, cuerpo) => {
    if (metodo === 'DELETE' && ruta === '/compartir/huertos/ana') nube.compartir.huertos = [];
    return api(metodo, ruta, cuerpo);
  };
  await AsyncStorage.setItem('huerto_datos_u1_h_ana', '{}');
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => botones[1].onPress());
  await abrirCompartir(nube);
  await screen.findByText('Lo estás viendo ahora');
  await act(async () => {
    await fireEvent.press(screen.getByText('Salir'));
  });
  expect(await screen.findByText('En el mio')).toBeTruthy();
  expect(screen.getByText('No estás en el huerto de nadie.')).toBeTruthy();
  expect(await AsyncStorage.getItem('huerto_datos_u1_h_ana')).toBeNull();
});
