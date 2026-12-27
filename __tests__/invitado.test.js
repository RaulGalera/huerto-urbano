import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaLocalProvider, useCuenta } from '../src/cuenta';
import { CuentaNubeProvider } from '../src/cuentaNube';
import { DatosProvider, useDatos } from '../src/datos';
import { ID_INVITADO } from '../src/contextoCuenta';
import { hayPrueba } from '../src/invitado';
import { vaciarCopiasDeFotos } from '../src/fotos';
import Login from '../src/pantallas/Login';
import AvisoPrueba from '../src/componentes/AvisoPrueba';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const JPEG = 'data:image/jpeg;base64,/9j/AAAA';
const VACIO = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], plagas: [], ajustes: {} };
const OK = { edad: true, privacidad: true, prueba: true };

function crearNube(datos = {}) {
  const servidor = { ...VACIO, ...datos };
  let sesion = false;
  let perfil = { id: 'sub1', usuario: 'ana', nombre: 'ana', rol: 'usuario' };
  const entrar = async () => {
    sesion = true;
  };
  return {
    servidor,
    fotos: {},
    llamadas: [],
    haySesion: async () => sesion,
    entrar,
    registrar: entrar,
    entrarConTokens: entrar,
    salir: async () => {
      sesion = false;
    },
    async api(metodo, ruta, cuerpo) {
      this.llamadas.push(metodo + ' ' + ruta);
      if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
      if (ruta === '/yo') return metodo === 'PATCH' ? (perfil = { ...perfil, ...cuerpo }) : perfil;
      if (ruta === '/importar') return Object.assign(servidor, cuerpo);
      if (ruta.startsWith('/fotos/')) return (this.fotos[ruta.slice(7)] = cuerpo.datos);
      return {};
    },
  };
}

let cuenta;
let datos;
function Huerto() {
  datos = useDatos();
  return <Text testID="parcelas">{datos.cargado ? datos.datos.parcelas.map((p) => p.nombre).join() : '...'}</Text>;
}

function Dentro() {
  cuenta = useCuenta();
  if (!cuenta.cargado) return null;
  if (!cuenta.usuario) return <Login conGoogle={false} />;
  return (
    <DatosProvider key={cuenta.usuario.id} usuarioId={cuenta.usuario.id}>
      <AvisoPrueba />
      <Huerto />
    </DatosProvider>
  );
}

const abrir = (Proveedor, props) =>
  render(
    <Proveedor {...props}>
      <Dentro />
    </Proveedor>,
  );

async function apuntar() {
  await fireEvent.press(await screen.findByText('Probar sin cuenta'));
  await waitFor(() => expect(datos.cargado).toBe(true));
  await act(async () => {
    const foto = datos.subirFoto(JPEG);
    datos.guardar('parcelas', { id: 'p1', nombre: 'Balcon', fotos: [foto] });
  });
  expect(await screen.findByText('Balcon')).toBeTruthy();
}

beforeEach(async () => {
  await vaciarCopiasDeFotos();
  await AsyncStorage.clear();
});

test('la entrada saluda a quien llega nuevo y ofrece probar sin cuenta', async () => {
  await abrir(CuentaNubeProvider, { nube: crearNube() });
  expect(await screen.findByRole('header', { name: 'Hola' })).toBeTruthy();
  expect(screen.getByText('Entra o prueba la app sin cuenta')).toBeTruthy();
});

test('se prueba sin cuenta, no se manda nada y sigue al volver a abrir', async () => {
  const nube = crearNube();
  await abrir(CuentaNubeProvider, { nube });
  await apuntar();
  expect(cuenta.nube).toBeNull();
  await act(async () => cuenta.cambiarModo(cuenta.usuario.id, 'completo'));
  await screen.unmount();
  await abrir(CuentaNubeProvider, { nube });
  expect(await screen.findByText('Balcon')).toBeTruthy();
  expect(cuenta.usuario.modo).toBe('completo');
  await act(async () => cuenta.salir());
  expect(await screen.findByText('Seguir probando sin cuenta')).toBeTruthy();
  expect(nube.llamadas).toEqual([]);
});

test('al crear la cuenta se lleva lo apuntado, las fotos y las preferencias', async () => {
  const nube = crearNube();
  await abrir(CuentaNubeProvider, { nube });
  await apuntar();
  await act(async () => cuenta.cambiarModo(cuenta.usuario.id, 'completo'));
  await fireEvent.press(screen.getByText('Crear cuenta'));
  expect(await screen.findByLabelText('Llevar a mi cuenta lo que he apuntado probando')).toBeTruthy();
  await act(async () => cuenta.registrar('Ana', 'ana', 'huerto4827x', 'es', OK));
  await waitFor(() => expect(nube.servidor.parcelas).toHaveLength(1));
  const [foto] = nube.servidor.parcelas[0].fotos;
  await waitFor(() => expect(nube.fotos[foto]).toBe(JPEG));
  expect(cuenta.usuario).toMatchObject({ id: 'sub1', modo: 'completo' });
  expect(cuenta.nube).toBe(nube);
  expect(await hayPrueba()).toBe(false);
});

test('si no se marca, la cuenta empieza vacia y la prueba se queda', async () => {
  const nube = crearNube();
  await abrir(CuentaNubeProvider, { nube });
  await apuntar();
  await act(async () => cuenta.pedirCuenta());
  await act(async () => cuenta.registrar('Ana', 'ana', 'huerto4827x', 'es', { ...OK, prueba: false }));
  await waitFor(() => expect(datos.cargado).toBe(true));
  expect(nube.servidor.parcelas).toEqual([]);
  expect(await hayPrueba()).toBe(true);
});

test('una cuenta que ya tiene datos no se mezcla con la prueba', async () => {
  const nube = crearNube({ parcelas: [{ id: 'x', nombre: 'Finca' }] });
  await abrir(CuentaNubeProvider, { nube });
  await apuntar();
  await act(async () => cuenta.pedirCuenta());
  await act(async () => cuenta.entrarConGoogle(async () => ({ IdToken: 'i', RefreshToken: 'r' }), OK));
  expect(await screen.findByText('Finca')).toBeTruthy();
  expect(nube.servidor.parcelas).toHaveLength(1);
  expect(await hayPrueba()).toBe(true);
});

test('borrar la prueba quita los datos y las fotos del dispositivo', async () => {
  await abrir(CuentaNubeProvider, { nube: crearNube() });
  await apuntar();
  await act(async () => cuenta.borrarMiCuenta());
  expect(await screen.findByText('Probar sin cuenta')).toBeTruthy();
  const claves = await AsyncStorage.getAllKeys();
  expect(claves.filter((c) => c.includes(ID_INVITADO) || c.startsWith('huerto_foto_'))).toEqual([]);
});

test('sin sitio no se borran las fotos de la prueba, que no estan en la nube', async () => {
  await AsyncStorage.setItem('huerto_foto_a', JPEG);
  await AsyncStorage.setItem('huerto_foto_b', JPEG);
  await vaciarCopiasDeFotos(['a']);
  expect(await AsyncStorage.getAllKeys()).toEqual(['huerto_foto_a']);
});

test('en modo local tambien se pasa a la cuenta nueva', async () => {
  await abrir(CuentaLocalProvider);
  await apuntar();
  await act(async () => cuenta.pedirCuenta());
  await act(async () => cuenta.registrar('Ana', 'ana', 'huerto4827x', 'es', OK));
  expect(await screen.findByText('Balcon')).toBeTruthy();
  expect(cuenta.usuario.nombre).toBe('Ana');
  expect(await hayPrueba()).toBe(false);
});
