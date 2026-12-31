import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaNubeProvider, mezclarConfig, validarRegistro } from '../src/cuentaNube';
import { useCuenta } from '../src/cuenta';
import { crearCola } from '../src/cola';
import { DatosProvider, useDatos } from '../src/datos';
import { ErrorNube } from '../src/nube';
import Login from '../src/pantallas/Login';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function crearNubeFalsa({ remotos = {}, sinRed = false } = {}) {
  const llamadas = [];
  let sesion = false;
  let perfil = { id: 'sub1', usuario: 'ana', nombre: 'ana', rol: 'usuario' };
  const servidor = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [], ajustes: {}, ...remotos };
  return {
    llamadas,
    servidor,
    red: { caida: sinRed },
    async haySesion() {
      return sesion;
    },
    async entrar(u, c) {
      if (c !== 'clave12345') throw new ErrorNube('Usuario o contraseña incorrectos', 400);
      sesion = true;
    },
    async registrar() {
      sesion = true;
    },
    async salir() {
      sesion = false;
    },
    async comprobar() {},
    async cambiarContrasena() {},
    async api(metodo, ruta, cuerpo) {
      llamadas.push([metodo, ruta, cuerpo]);
      if (this.red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      if (ruta === '/yo' && metodo === 'GET') return perfil;
      if (ruta === '/yo' && metodo === 'PATCH') return (perfil = { ...perfil, ...cuerpo });
      if (ruta === '/yo' && metodo === 'DELETE') return null;
      if (ruta === '/config') return { precioAgua: 3 };
      if (ruta === '/yo/datos') return { perfil, ...servidor };
      if (ruta === '/importar') {
        Object.assign(servidor, cuerpo);
        return { importados: 1 };
      }
      const [, tipo, id] = ruta.split('/');
      if (metodo === 'PUT' && tipo === 'ajustes') return (servidor.ajustes = cuerpo);
      if (metodo === 'PUT') {
        servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
        return cuerpo;
      }
      if (metodo === 'DELETE') {
        servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
        return null;
      }
      return null;
    },
  };
}

beforeEach(() => AsyncStorage.clear());

test('validarRegistro pide 10 caracteres y un numero', () => {
  const ok = { edad: true, privacidad: true };
  expect(validarRegistro('Ana', 'ana', 'corta1', ok)).toBe(
    'La contraseña debe tener al menos 10 caracteres y un número',
  );
  expect(validarRegistro('Ana', 'ana', 'sinnumeros', ok)).toBe(
    'La contraseña debe tener al menos 10 caracteres y un número',
  );
  expect(validarRegistro('Ana', 'ana', 'clave12345', { edad: true })).toBe(
    'Tienes que aceptar la política de privacidad y las condiciones de uso',
  );
  expect(validarRegistro('Ana', 'ana', 'clave12345', ok)).toBe(null);
});

test('mezclarConfig completa con los valores por defecto', () => {
  const c = mezclarConfig({ precioAgua: 3 });
  expect(c.precioAgua).toBe(3);
  expect(c.precios.tomate).toBeGreaterThan(0);
});

test('la cola guarda lo que no se pudo enviar y lo manda despues', async () => {
  let guardado = [];
  const nube = crearNubeFalsa({ sinRed: true });
  const cola = crearCola({ nube, leer: async () => guardado, guardar: async (l) => (guardado = l) });
  await cola.enviar({ metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { id: 'p1', nombre: 'A' } });
  expect(guardado).toHaveLength(1);
  nube.red.caida = false;
  expect(await cola.vaciar()).toBe(true);
  expect(guardado).toHaveLength(0);
  expect(nube.servidor.parcelas).toEqual([{ id: 'p1', nombre: 'A' }]);
});

function Prueba() {
  const { cargado, usuario } = useCuenta();
  if (!cargado) return null;
  if (!usuario) return <Login />;
  return (
    <DatosProvider usuarioId={usuario.id}>
      <Datos />
    </DatosProvider>
  );
}

let acciones;
function Datos() {
  const { datos, guardar, borrar, guardarAjustes, cargado } = useDatos();
  const { usuario } = useCuenta();
  acciones = { guardar, borrar, guardarAjustes };
  if (!cargado) return null;
  return (
    <Text>
      {usuario.nombre} tiene {datos.parcelas.length} parcelas
    </Text>
  );
}

async function entrar(nube) {
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'ana');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'clave12345');
  await fireEvent.press(screen.getByText('Entrar'));
}

test('con contrasena mala no entra y muestra el error', async () => {
  const nube = crearNubeFalsa();
  await render(
    <CuentaNubeProvider nube={nube}>
      <Prueba />
    </CuentaNubeProvider>,
  );
  await fireEvent.changeText(await screen.findByLabelText('Usuario'), 'ana');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'mala');
  await fireEvent.press(screen.getByText('Entrar'));
  expect(await screen.findByText('Usuario o contraseña incorrectos')).toBeTruthy();
});

test('al entrar carga los datos de la nube y guarda los cambios alli', async () => {
  const nube = crearNubeFalsa({ remotos: { parcelas: [{ id: 'p1', nombre: 'Bancal' }] } });
  await entrar(nube);
  expect(await screen.findByText('ana tiene 1 parcelas')).toBeTruthy();
  await act(async () => acciones.guardar('parcelas', { nombre: 'Mesa' }));
  expect(await screen.findByText('ana tiene 2 parcelas')).toBeTruthy();
  await waitFor(() => expect(nube.servidor.parcelas).toHaveLength(2));
  await act(async () => acciones.borrar('parcelas', 'p1'));
  await waitFor(() => expect(nube.servidor.parcelas.map((p) => p.nombre)).toEqual(['Mesa']));
  await act(async () => acciones.guardarAjustes({ ciudad: { nombre: 'Sevilla' } }));
  await waitFor(() => expect(nube.servidor.ajustes).toEqual({ ciudad: { nombre: 'Sevilla' } }));
});

test('si la nube esta vacia sube los datos de la cuenta local con el mismo usuario', async () => {
  await AsyncStorage.setItem('huerto_usuarios', JSON.stringify([{ id: 'loc1', usuario: 'Ana' }]));
  await AsyncStorage.setItem(
    'huerto_datos_loc1',
    JSON.stringify({
      parcelas: [
        { id: 'p9', nombre: 'Antigua' },
        { id: 'p8', nombre: 'Otra' },
      ],
      ajustes: { ciudad: { nombre: 'Madrid' } },
    }),
  );
  const nube = crearNubeFalsa();
  await entrar(nube);
  expect(await screen.findByText('ana tiene 2 parcelas')).toBeTruthy();
  expect(nube.llamadas.find((l) => l[1] === '/importar')[2].parcelas).toHaveLength(2);
  expect(nube.servidor.ajustes).toEqual({ ciudad: { nombre: 'Madrid' } });
});

test('si falla la red al aceptar las condiciones no las da por aceptadas', async () => {
  let cuenta;
  function Captura() {
    cuenta = useCuenta();
    return null;
  }
  const nube = crearNubeFalsa();
  await nube.entrar('ana', 'clave12345');
  await render(
    <CuentaNubeProvider nube={nube}>
      <Captura />
    </CuentaNubeProvider>,
  );
  await waitFor(() => expect(cuenta.usuario).toBeTruthy());
  nube.red.caida = true;
  let fallo;
  await act(async () => {
    fallo = await cuenta.aceptarCondiciones({ edad: true, privacidad: true });
  });
  expect(fallo).toBe('No hay conexión con el servidor');
  expect(cuenta.usuario.legal).toBeUndefined();
  nube.red.caida = false;
  await act(async () => {
    fallo = await cuenta.aceptarCondiciones({ edad: true, privacidad: true });
  });
  expect(fallo).toBe(null);
  expect(cuenta.usuario.legal.version).toBeTruthy();
});

async function montarCuenta(nube) {
  const r = {};
  function Captura() {
    r.actual = useCuenta();
    return null;
  }
  await render(
    <CuentaNubeProvider nube={nube}>
      <Captura />
    </CuentaNubeProvider>,
  );
  await waitFor(() => expect(r.actual.cargado).toBe(true));
  return r;
}

test('la cola espera si la nube pide ir mas despacio y no pierde el cambio', async () => {
  let pendientes = [];
  const rechazar = jest.fn();
  const respuestas = [429, 408, 401];
  const nube = {
    api: jest.fn(async () => {
      if (respuestas.length) throw new ErrorNube('espera', respuestas.shift());
    }),
  };
  const cola = crearCola({ nube, leer: async () => pendientes, guardar: async (l) => (pendientes = l), rechazar });
  await cola.enviar({ metodo: 'PUT', ruta: '/riegos/r1', cuerpo: {} });
  expect(await cola.vaciar()).toBe(false);
  expect(await cola.vaciar()).toBe(false);
  expect(pendientes).toHaveLength(1);
  expect(await cola.vaciar()).toBe(true);
  expect(pendientes).toEqual([]);
  expect(rechazar).not.toHaveBeenCalled();
});

test('si la cuenta se crea pero falla el perfil se entra igual', async () => {
  const nube = crearNubeFalsa();
  const api = nube.api;
  nube.api = async function (metodo, ruta, cuerpo) {
    if (metodo === 'PATCH') throw new ErrorNube('Error interno', 500);
    return api.call(this, metodo, ruta, cuerpo);
  };
  const aviso = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const c = await montarCuenta(nube);
  let error;
  await act(async () => {
    error = await c.actual.registrar('Ana', 'ana', 'secreta123', 'es', { edad: true, privacidad: true });
  });
  expect(error).toBe(null);
  expect(c.actual.usuario.id).toBe('sub1');
  expect(c.actual.usuario.legal).toBeUndefined();
  aviso.mockRestore();
});

function sinPerfil(estado) {
  const nube = crearNubeFalsa();
  const api = nube.api;
  nube.api = async function (metodo, ruta, cuerpo) {
    if (ruta === '/yo')
      throw new ErrorNube(estado === 401 ? 'Tienes que iniciar sesión' : 'Error del servidor', estado);
    return api.call(this, metodo, ruta, cuerpo);
  };
  nube.entrarConTokens = () => nube.entrar('ana', 'clave12345');
  return nube;
}

test('si al entrar no llega el perfil se ensena el motivo', async () => {
  await entrar(sinPerfil(500));
  expect(await screen.findByText('Error del servidor')).toBeTruthy();
  expect(screen.getByText('Entrar')).toBeTruthy();
});

test.each([401, 500, 0])(
  'entrar sin perfil con un %s devuelve el error y no deja la sesion a medias',
  async (estado) => {
    const nube = sinPerfil(estado);
    const c = await montarCuenta(nube);
    let r;
    await act(async () => (r = await c.actual.entrar('ana', 'clave12345')));
    expect(r).toBeTruthy();
    expect(await nube.haySesion()).toBe(false);
    await act(async () => (r = await c.actual.entrarConGoogle(async () => ({ IdToken: 'i', RefreshToken: 'r' }))));
    expect(r).toBeTruthy();
    expect(c.actual.usuario).toBe(null);
    expect(await nube.haySesion()).toBe(false);
  },
);

test('si la cuenta se crea pero no se puede abrir se dice que ya existe', async () => {
  const aviso = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const nube = sinPerfil(500);
  const c = await montarCuenta(nube);
  let r;
  await act(async () => {
    r = await c.actual.registrar('Ana', 'ana', 'secreta123', 'es', { edad: true, privacidad: true });
  });
  expect(r).toBe('Tu cuenta ya está creada, pero no se ha podido abrir. Entra con tu usuario y tu contraseña.');
  expect(await nube.haySesion()).toBe(false);
  aviso.mockRestore();
});

test('borrar la cuenta quita del dispositivo todo lo de esa persona y nada mas', async () => {
  const nube = crearNubeFalsa();
  await nube.entrar('ana', 'clave12345');
  const c = await montarCuenta(nube);
  const conFoto = (id) => JSON.stringify({ parcelas: [{ id: 'p', fotos: [id] }] });
  await AsyncStorage.multiSet([
    ['huerto_datos_sub1', conFoto('f1')],
    ['huerto_datos_sub1_h_luis', conFoto('f2')],
    ['huerto_pendientes_sub1', '[]'],
    ['huerto_rechazados_sub1_h_luis', '[]'],
    ['huerto_datos_sub12', conFoto('f3')],
    ['huerto_foto_f1', 'x'],
    ['huerto_foto_f2', 'x'],
    ['huerto_foto_f3', 'x'],
  ]);
  await act(async () => {
    expect(await c.actual.borrarMiCuenta('clave12345')).toBe(null);
  });
  const quedan = (await AsyncStorage.getAllKeys()).filter((k) => !k.startsWith('huerto_nube_')).sort();
  expect(quedan).toEqual(['huerto_datos_sub12', 'huerto_foto_f3']);
});

function conUsuarios(nube, rol) {
  const api = nube.api;
  const lista = [
    { id: 'sub1', usuario: 'ana', rol },
    { id: 'sub2', usuario: 'luis', rol: 'usuario' },
  ];
  nube.api = async function (metodo, ruta, cuerpo) {
    if (ruta === '/yo' && metodo === 'GET') return { ...lista[0], nombre: 'Ana' };
    if (ruta === '/usuarios') return lista;
    if (ruta === '/usuarios/sub2') {
      if (this.red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      return metodo === 'PATCH' ? { ...lista[1], ...cuerpo } : null;
    }
    if (ruta === '/config' && metodo === 'PUT') return cuerpo;
    return api.call(this, metodo, ruta, cuerpo);
  };
  return nube;
}

test('el admin ve a todos, cambia roles, borra y guarda la configuracion', async () => {
  const nube = conUsuarios(crearNubeFalsa(), 'admin');
  await nube.entrar('ana', 'clave12345');
  const c = await montarCuenta(nube);
  await waitFor(() => expect(c.actual.usuarios).toHaveLength(2));
  const hacer = async (fn) => {
    let r;
    await act(async () => (r = await fn()));
    return r;
  };
  expect(await hacer(() => c.actual.cambiarRol('sub2', 'admin'))).toBe(null);
  expect(c.actual.usuarios[1].rol).toBe('admin');
  expect(await hacer(() => c.actual.borrarUsuario('sub1'))).toBe('No puedes borrar tu propio usuario');
  nube.red.caida = true;
  expect(await hacer(() => c.actual.borrarUsuario('sub2'))).toBe('No hay conexión con el servidor');
  expect(c.actual.usuarios).toHaveLength(2);
  nube.red.caida = false;
  expect(await hacer(() => c.actual.borrarUsuario('sub2'))).toBe(null);
  expect(c.actual.usuarios).toHaveLength(1);
  expect(await hacer(() => c.actual.guardarConfig({ ...c.actual.config, precioAgua: 4 }))).toBe(null);
  expect(JSON.parse(await AsyncStorage.getItem('huerto_nube_config')).precioAgua).toBe(4);
});

test('un usuario normal no pide la lista de usuarios', async () => {
  const nube = conUsuarios(crearNubeFalsa(), 'usuario');
  const espia = jest.spyOn(nube, 'api');
  await nube.entrar('ana', 'clave12345');
  const c = await montarCuenta(nube);
  expect(c.actual.esAdmin).toBe(false);
  expect(c.actual.usuarios).toHaveLength(1);
  expect(espia.mock.calls.some(([, ruta]) => ruta === '/usuarios')).toBe(false);
});

test('entrar con Google guarda la sesion, y cancelar o fallar no entra', async () => {
  const nube = crearNubeFalsa();
  nube.entrarConTokens = jest.fn(() => nube.entrar('ana', 'clave12345'));
  const c = await montarCuenta(nube);
  let r;
  await act(async () => (r = await c.actual.entrarConGoogle(async () => null)));
  expect([r, c.actual.usuario]).toEqual([null, null]);
  await act(async () => (r = await c.actual.entrarConGoogle(async () => Promise.reject(new Error('x')))));
  expect(r).toBe('No se ha podido entrar con Google');
  await act(async () => (r = await c.actual.entrarConGoogle(async () => ({ IdToken: 'i', RefreshToken: 'r' }))));
  expect(r).toBe(null);
  expect(c.actual.usuario.id).toBe('sub1');
});

test('sin conexion se entra con el perfil guardado y si la sesion ya no vale se sale', async () => {
  await AsyncStorage.setItem('huerto_nube_perfil', JSON.stringify({ id: 'sub1', usuario: 'ana', rol: 'usuario' }));
  await AsyncStorage.setItem('huerto_nube_config', JSON.stringify({ precioAgua: 9 }));
  const nube = crearNubeFalsa({ sinRed: true });
  await nube.entrar('ana', 'clave12345');
  const c = await montarCuenta(nube);
  expect(c.actual.usuario.usuario).toBe('ana');
  expect(c.actual.config.precioAgua).toBe(9);
  const caducada = crearNubeFalsa();
  caducada.api = async () => {
    throw new ErrorNube('Tu sesión ha caducado, vuelve a entrar', 401);
  };
  await caducada.entrar('ana', 'clave12345');
  const d = await montarCuenta(caducada);
  expect(d.actual.usuario).toBe(null);
  expect(await caducada.haySesion()).toBe(false);
});

async function conPerfilGuardado() {
  await AsyncStorage.setItem(
    'huerto_nube_perfil',
    JSON.stringify({ id: 'sub1', usuario: 'ana', nombre: 'Guardada', rol: 'usuario' }),
  );
  const nube = crearNubeFalsa();
  await nube.entrar('ana', 'clave12345');
  const api = nube.api;
  let soltar;
  const espera = new Promise((r) => (soltar = r));
  nube.api = async function (metodo, ruta, cuerpo) {
    if (ruta === '/yo' && metodo === 'GET') await espera;
    return api.call(this, metodo, ruta, cuerpo);
  };
  return { nube, soltar: () => act(async () => soltar()) };
}

test('con el perfil guardado se entra sin esperar al servidor y luego se actualiza', async () => {
  const { nube, soltar } = await conPerfilGuardado();
  const c = await montarCuenta(nube);
  expect(c.actual.usuario.nombre).toBe('Guardada');
  await soltar();
  await waitFor(() => expect(c.actual.usuario.nombre).toBe('ana'));
});

test('si se sale antes de que conteste el servidor no se vuelve a entrar solo', async () => {
  const { nube, soltar } = await conPerfilGuardado();
  const c = await montarCuenta(nube);
  await act(async () => c.actual.salir());
  await soltar();
  expect(c.actual.usuario).toBe(null);
  expect(await AsyncStorage.getItem('huerto_nube_perfil')).toBe(null);
});

test('un cambio de perfil hecho mientras carga no se pisa con el antiguo', async () => {
  const { nube, soltar } = await conPerfilGuardado();
  const c = await montarCuenta(nube);
  await act(async () => c.actual.cambiarTema('sub1', 'oscuro'));
  await soltar();
  expect(c.actual.usuario.tema).toBe('oscuro');
});

test('unas cuentas locales dañadas no impiden entrar ni sincronizar', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.setItem('huerto_usuarios', '[{"id":"loc1"');
  const nube = crearNubeFalsa();
  await entrar(nube);
  expect(await screen.findByText('ana tiene 0 parcelas')).toBeTruthy();
  expect(await AsyncStorage.getItem('huerto_usuarios_danado')).toBe('[{"id":"loc1"');
  await waitFor(async () => expect(await AsyncStorage.getItem('huerto_al_dia_sub1')).toBe('1'));
  console.warn.mockRestore();
});
