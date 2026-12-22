import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaProvider, useCuenta } from '../src/cuenta';
import Login from '../src/pantallas/Login';
import { ponerIdioma } from '../src/idioma';
import { CONTRASENA_FLOJA } from '../src/contrasena';
import { fallosEntrar, fallosRegistro, reglasContrasena } from '../src/registro';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const BIEN = {
  nombre: 'Ana',
  usuario: 'ana',
  contrasena: 'secreta123',
  repetir: 'secreta123',
  edad: true,
  privacidad: true,
};

test('un registro correcto no tiene fallos', () => {
  expect(fallosRegistro(BIEN)).toEqual({});
});

test('cada campo mal rellenado tiene su aviso', () => {
  const f = fallosRegistro({
    nombre: ' ',
    usuario: 'a b',
    contrasena: 'corta',
    repetir: 'otra',
    edad: false,
    privacidad: false,
  });
  expect(Object.keys(f)).toEqual(['nombre', 'usuario', 'contrasena', 'repetir', 'edad', 'privacidad']);
  expect(fallosRegistro({ ...BIEN, nombre: '<b>Ana</b>' }).nombre).toMatch(/no puede llevar código/);
  expect(fallosRegistro({ ...BIEN, repetir: '' }).repetir).toBe('Escribe la contraseña otra vez');
});

test('para entrar solo hace falta rellenar los dos campos', () => {
  expect(fallosEntrar({ usuario: '', contrasena: '' })).toEqual({
    usuario: 'Escribe tu usuario',
    contrasena: 'Escribe tu contraseña',
  });
  expect(fallosEntrar({ usuario: 'ana', contrasena: 'x' })).toEqual({});
});

test('las reglas de la contraseña se cumplen por separado', () => {
  const cumplidas = (texto) => reglasContrasena(texto).map((r) => r.cumple);
  expect(cumplidas('')).toEqual([false, false, false]);
  expect(cumplidas('1')).toEqual([false, true, false]);
  expect(cumplidas('abcdefghij')).toEqual([true, false, true]);
  expect(cumplidas('abcdefghi1')).toEqual([true, true, true]);
  expect(cumplidas('1234567890')).toEqual([true, true, false]);
});

test('una contraseña fácil de adivinar se avisa en su campo', () => {
  const con = (contrasena, usuario) => fallosRegistro({ ...BIEN, usuario, contrasena, repetir: contrasena }).contrasena;
  expect(con('mariluz2026', 'mariluz')).toBe(CONTRASENA_FLOJA);
  expect(con('mariluz2026', 'pepe')).toBeUndefined();
  expect(con('corta', 'pepe')).toMatch(/al menos 10 caracteres/);
  expect(reglasContrasena('mariluz2026', 'mariluz').map((r) => r.cumple)).toEqual([true, true, false]);
});

describe('pantalla de entrada', () => {
  beforeEach(async () => {
    ponerIdioma('es');
    await AsyncStorage.clear();
    await render(
      <CuentaProvider>
        <Prueba />
      </CuentaProvider>,
    );
    await screen.findByText('Entrar');
  });
  afterEach(() => ponerIdioma('es'));

  function Prueba() {
    const { cargado, usuario } = useCuenta();
    if (!cargado) return null;
    return usuario ? <Text>Dentro {usuario.nombre}</Text> : <Login />;
  }

  const escribir = (etiqueta, texto) => fireEvent.changeText(screen.getByLabelText(etiqueta), texto);

  test('avisa de los campos vacíos al entrar', async () => {
    await fireEvent.press(screen.getByText('Entrar'));
    expect(screen.getByText('Escribe tu usuario')).toBeTruthy();
    expect(screen.getByText('Escribe tu contraseña')).toBeTruthy();
    await escribir('Usuario', 'admin');
    expect(screen.queryByText('Escribe tu usuario')).toBeNull();
  });

  test('se puede ver la contraseña', async () => {
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByLabelText('Mostrar contraseña'));
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(false);
    await fireEvent.press(screen.getByLabelText('Ocultar contraseña'));
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);
  });

  test('explica qué hacer si no recuerdas la contraseña', async () => {
    await fireEvent.press(screen.getByText('No recuerdo la contraseña'));
    expect(screen.getByText(/guardada solo en este dispositivo/)).toBeTruthy();
  });

  test('el idioma se cambia antes de entrar', async () => {
    await fireEvent.press(screen.getByText('English'));
    expect(screen.getByText('Welcome back')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });

  test('el registro avisa al salir de cada campo y de un usuario repetido', async () => {
    await fireEvent.press(screen.getByText('No tengo cuenta, quiero registrarme'));
    await escribir('Usuario', 'a');
    expect(screen.queryByText(/debe tener de 3 a 20/)).toBeNull();
    await fireEvent(screen.getByLabelText('Usuario'), 'blur');
    expect(screen.getByText(/debe tener de 3 a 20/)).toBeTruthy();
    await escribir('Nombre', 'Otra persona');
    await escribir('Usuario', 'admin');
    await escribir('Contraseña', 'admin12345');
    expect(screen.getByLabelText('Difícil de adivinar: pendiente')).toBeTruthy();
    await fireEvent(screen.getByLabelText('Contraseña'), 'blur');
    expect(screen.getByText(CONTRASENA_FLOJA)).toBeTruthy();
    await escribir('Contraseña', 'secreta123');
    expect(screen.queryByText(CONTRASENA_FLOJA)).toBeNull();
    expect(screen.getByLabelText('Al menos un número: cumplido')).toBeTruthy();
    await escribir('Repetir contraseña', 'secreta123');
    expect(screen.getByText('Las contraseñas coinciden')).toBeTruthy();
    await fireEvent.press(screen.getByText('Tengo 14 años o más'));
    await fireEvent.press(screen.getByText(/He leído y acepto/));
    await fireEvent.press(screen.getByText('Crear cuenta'));
    expect(await screen.findByText('Ese usuario ya existe')).toBeTruthy();
    await escribir('Usuario', 'marta');
    expect(screen.queryByText('Ese usuario ya existe')).toBeNull();
    await fireEvent.press(screen.getByText('Crear cuenta'));
    expect(await screen.findByText('Dentro Otra persona')).toBeTruthy();
  });
});
