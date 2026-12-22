import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import { NotificacionProvider, useNotificacion } from '../src/componentes/Notificacion';
import { hacerFilas, tituloDia, tituloMes } from '../src/grupos';
import { ponerIdioma } from '../src/idioma';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

afterEach(() => ponerIdioma('es'));

test('el título de cada día se lee como lo diría una persona', () => {
  expect(tituloDia('2026-03-01', '2026-03-01')).toBe('Hoy, 1 de marzo');
  expect(tituloDia('2026-02-28', '2026-03-01')).toBe('Ayer, 28 de febrero');
  expect(tituloDia('2026-02-27', '2026-03-01')).toBe('Viernes, 27 de febrero');
  expect(tituloDia('2025-12-31', '2026-01-01')).toBe('Ayer, 31 de diciembre');
  expect(tituloDia('2025-12-30', '2026-01-01')).toBe('Martes, 30 de diciembre de 2025');
  expect(tituloDia('', '2026-01-01')).toBe('Sin fecha');
  ponerIdioma('en');
  expect(tituloDia('2026-03-01', '2026-03-01')).toBe('Today, March 1');
  expect(tituloDia('2025-12-30', '2026-01-01')).toBe('Tuesday, December 30, 2025');
});

test('el título del mes lleva el año', () => {
  expect(tituloMes('2026-03-01')).toBe('Marzo de 2026');
  expect(tituloMes('')).toBe('Sin fecha');
  ponerIdioma('en');
  expect(tituloMes('2026-03-01')).toBe('March 2026');
});

const items = [
  { id: 'a', f: '2026-03-01' },
  { id: 'b', f: '2026-03-01' },
  { id: 'c', f: '2026-03-01' },
  { id: 'd', f: '2026-02-20' },
];

test('las filas se parten por día y por columnas', () => {
  const filas = hacerFilas(items, 2, (x) => tituloDia(x.f, '2026-03-01'));
  expect(filas.map((x) => x.titulo || x.items.map((y) => y.id).join(''))).toEqual([
    'Hoy, 1 de marzo',
    'ab',
    'c',
    'Viernes, 20 de febrero',
    'd',
  ]);
  expect(new Set(filas.map((x) => x.id)).size).toBe(filas.length);
});

test('sin día solo se reparten en columnas', () => {
  expect(hacerFilas(items, 3).map((x) => x.items.length)).toEqual([3, 1]);
  expect(hacerFilas([], 2)).toEqual([]);
});

test('el aviso deja deshacer', async () => {
  const deshacer = jest.fn();
  function Prueba() {
    const { notificar } = useNotificacion();
    return (
      <Pressable onPress={() => notificar('Borrado', deshacer)}>
        <Text>Quitar</Text>
      </Pressable>
    );
  }
  await render(
    <NotificacionProvider>
      <Prueba />
    </NotificacionProvider>,
  );
  await fireEvent.press(screen.getByText('Quitar'));
  expect(screen.getByText('Borrado')).toBeTruthy();
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(deshacer).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Recuperado')).toBeTruthy();
});
