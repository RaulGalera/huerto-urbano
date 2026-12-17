import { useContext } from 'react';
import { act, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ADMIN_INICIAL, CuentaLocalProvider } from '../src/cuenta';
import { CuentaContext } from '../src/contextoCuenta';
import { crearClave } from '../src/claves';
import { sha256 } from '../src/sha256';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const ACEPTA = { edad: true, privacidad: true };

async function montar(guardado = {}) {
  await AsyncStorage.clear();
  for (const [k, v] of Object.entries(guardado))
    await AsyncStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  const ref = { actual: null };
  function Espia() {
    ref.actual = useContext(CuentaContext);
    return null;
  }
  render(
    <CuentaLocalProvider>
      <Espia />
    </CuentaLocalProvider>,
  );
  await waitFor(() => expect(ref.actual.cargado).toBe(true));
  return ref;
}

async function hacer(fn) {
  let r;
  await act(async () => {
    r = fn();
  });
  return r;
}

async function guardados() {
  return JSON.parse(await AsyncStorage.getItem('huerto_usuarios'));
}

test('la primera vez crea el admin sin guardar la contrasena en claro', async () => {
  const c = await montar();
  expect(c.actual.usuarios).toHaveLength(1);
  expect(c.actual.usuarios[0].rol).toBe('admin');
  const texto = await AsyncStorage.getItem('huerto_usuarios');
  expect(texto).not.toContain(ADMIN_INICIAL.contrasena);
  expect((await guardados())[0].sal).toHaveLength(32);
  expect(c.actual.usuario).toBe(null);
});

test('entrar con datos malos no abre sesion y no dice que fallo', async () => {
  const c = await montar();
  expect(await hacer(() => c.actual.entrar('admin', 'mal'))).toBe('Usuario o contraseña incorrectos');
  expect(await hacer(() => c.actual.entrar('nadie', 'admin123'))).toBe('Usuario o contraseña incorrectos');
  expect(c.actual.usuario).toBe(null);
  expect(await AsyncStorage.getItem('huerto_sesion')).toBe(null);
  expect(await hacer(() => c.actual.entrar('  ADMIN ', 'admin123'))).toBe(null);
  expect(c.actual.esAdmin).toBe(true);
});

test('una sesion guardada de un usuario que ya no existe no entra', async () => {
  const lista = [{ id: 'u1', usuario: 'ana', nombre: 'Ana', rol: 'usuario', ...crearClave('secreta1') }];
  const c = await montar({ huerto_usuarios: lista, huerto_sesion: 'borrado' });
  expect(c.actual.usuario).toBe(null);
  const d = await montar({ huerto_usuarios: lista, huerto_sesion: 'u1' });
  expect(d.actual.usuario.usuario).toBe('ana');
});

test('las claves antiguas se pasan al formato con sal al entrar', async () => {
  const lista = [{ id: 'u1', usuario: 'ana', nombre: 'Ana', rol: 'admin', clave: sha256('huerto:ana:secreta1') }];
  const c = await montar({ huerto_usuarios: lista });
  expect(await hacer(() => c.actual.entrar('ana', 'secreta1'))).toBe(null);
  const u = (await guardados())[0];
  expect(u.v).toBe(2);
  expect(u.clave).not.toBe(sha256('huerto:ana:secreta1'));
});

test('el registro valida usuario, contrasena, edad y privacidad', async () => {
  const c = await montar();
  const reg = (n, u, p, a = ACEPTA) => hacer(() => c.actual.registrar(n, u, p, 'es', a));
  expect(await reg('', 'ana', 'secreta1')).toBe('Rellena todos los campos');
  expect(await reg('Ana', 'a b', 'secreta1')).toMatch(/de 3 a 20/);
  expect(await reg('Ana', 'ab', 'secreta1')).toMatch(/de 3 a 20/);
  expect(await reg('Ana', '<script>', 'secreta1')).toMatch(/de 3 a 20/);
  expect(await reg('Ana', 'ana', '12345')).toMatch(/al menos 6/);
  expect(await reg('Ana', 'Admin', 'secreta1')).toBe('Ese usuario ya existe');
  expect(await reg('Ana', 'ana', 'secreta1', { privacidad: true })).toMatch(/14 años/);
  expect(await reg('Ana', 'ana', 'secreta1', { edad: true })).toMatch(/privacidad/);
  expect(c.actual.usuarios).toHaveLength(1);
  expect(await reg(' Ana ', ' ana ', 'secreta1')).toBe(null);
  expect(c.actual.usuario).toMatchObject({ usuario: 'ana', nombre: 'Ana', rol: 'usuario' });
  expect(c.actual.usuario.legal.version).toBeTruthy();
  expect(c.actual.esAdmin).toBe(false);
  expect(await AsyncStorage.getItem('huerto_usuarios')).not.toContain('secreta1');
});

test('cambiar la contrasena pide la actual', async () => {
  const c = await montar();
  await hacer(() => c.actual.entrar('admin', 'admin123'));
  const id = c.actual.usuario.id;
  expect(await hacer(() => c.actual.cambiarContrasena(id, 'mal', 'nueva123'))).toMatch(/actual no es correcta/);
  expect(await hacer(() => c.actual.cambiarContrasena(id, 'admin123', '123'))).toMatch(/al menos 6/);
  expect(await hacer(() => c.actual.cambiarContrasena(id, 'admin123', 'nueva123'))).toBe(null);
  await hacer(() => c.actual.salir());
  expect(await hacer(() => c.actual.entrar('admin', 'admin123'))).toBe('Usuario o contraseña incorrectos');
  expect(await hacer(() => c.actual.entrar('admin', 'nueva123'))).toBe(null);
});

test('siempre queda un admin', async () => {
  const c = await montar();
  await hacer(() => c.actual.registrar('Ana', 'ana', 'secreta1', 'es', ACEPTA));
  await hacer(() => c.actual.salir());
  await hacer(() => c.actual.entrar('admin', 'admin123'));
  const admin = c.actual.usuario.id;
  expect(await hacer(() => c.actual.cambiarRol(admin, 'usuario'))).toMatch(/al menos un administrador/);
  expect(await hacer(() => c.actual.borrarMiCuenta('admin123'))).toMatch(/al menos un administrador/);
  expect(await hacer(() => c.actual.borrarUsuario(admin))).toBe('No puedes borrar tu propio usuario');
  expect(c.actual.usuarios).toHaveLength(2);
});

test('borrar mi cuenta pide la contrasena y borra mis datos', async () => {
  const c = await montar();
  await hacer(() => c.actual.registrar('Ana', 'ana', 'secreta1', 'es', ACEPTA));
  const id = c.actual.usuario.id;
  await AsyncStorage.setItem('huerto_datos_' + id, '{"parcelas":[]}');
  expect(await hacer(() => c.actual.borrarMiCuenta('mal'))).toMatch(/actual no es correcta/);
  expect(c.actual.usuarios).toHaveLength(2);
  expect(await hacer(() => c.actual.borrarMiCuenta('secreta1'))).toBe(null);
  expect(c.actual.usuario).toBe(null);
  expect(c.actual.usuarios.map((u) => u.usuario)).toEqual(['admin']);
  expect(await AsyncStorage.getItem('huerto_datos_' + id)).toBe(null);
  expect(await AsyncStorage.getItem('huerto_sesion')).toBe(null);
});

test('el admin borra a otro usuario con sus datos', async () => {
  const c = await montar();
  await hacer(() => c.actual.registrar('Ana', 'ana', 'secreta1', 'es', ACEPTA));
  const ana = c.actual.usuario.id;
  await AsyncStorage.setItem('huerto_datos_' + ana, '{}');
  await hacer(() => c.actual.salir());
  await hacer(() => c.actual.entrar('admin', 'admin123'));
  expect(await hacer(() => c.actual.cambiarRol(ana, 'admin'))).toBe(null);
  expect(c.actual.usuarios.find((u) => u.id === ana).rol).toBe('admin');
  expect(await hacer(() => c.actual.borrarUsuario(ana))).toBe(null);
  expect(c.actual.usuarios).toHaveLength(1);
  expect(await AsyncStorage.getItem('huerto_datos_' + ana)).toBe(null);
});

test('las preferencias y el nombre se guardan', async () => {
  const c = await montar();
  await hacer(() => c.actual.entrar('admin', 'admin123'));
  const id = c.actual.usuario.id;
  expect(await hacer(() => c.actual.cambiarNombre(id, '   '))).toBe('Rellena todos los campos');
  expect(await hacer(() => c.actual.cambiarNombre(id, '<b>Ana</b>'))).toContain('no puede llevar código');
  await hacer(() => c.actual.cambiarNombre(id, ' Jefa '));
  await hacer(() => c.actual.cambiarTema(id, 'oscuro'));
  await hacer(() => c.actual.cambiarTexto(id, 'grande'));
  await hacer(() => c.actual.cambiarAvisos(id, true));
  await hacer(() => c.actual.cambiarIdioma(id, 'en'));
  await hacer(() => c.actual.marcarBienvenida(id));
  expect((await guardados())[0]).toMatchObject({
    nombre: 'Jefa',
    tema: 'oscuro',
    texto: 'grande',
    avisos: true,
    idioma: 'en',
    bienvenida: true,
  });
});

test('la configuracion guardada se carga y actualiza los precios viejos', async () => {
  const c = await montar({ huerto_config: { precioAgua: 9, versionPrecios: -1, precios: {} } });
  expect(c.actual.config.precioAgua).toBe(9);
  expect(c.actual.config.versionPrecios).not.toBe(-1);
  await hacer(() => c.actual.guardarConfig({ ...c.actual.config, precioAgua: 4 }));
  expect(JSON.parse(await AsyncStorage.getItem('huerto_config')).precioAgua).toBe(4);
});
