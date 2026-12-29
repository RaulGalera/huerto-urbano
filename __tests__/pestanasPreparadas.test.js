import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import Pestanas, { alIr } from '../src/componentes/Pestanas';

const PRIMERO = { actual: 'uno', nuevo: false, inicial: null, vueltas: {} };
const montajes = jest.fn();

function Uno({ abrirNuevo }) {
  montajes('uno');
  return <Text>{'pantalla uno' + (abrirNuevo ? ' nueva' : '')}</Text>;
}

function Dos({ abrirNuevo, inicial }) {
  montajes('dos');
  return <Text>{'pantalla dos' + (abrirNuevo ? ' nueva ' + inicial.valor : '')}</Text>;
}

const comun = { pantallas: { uno: Uno, dos: Dos, tres: Uno }, preparadas: ['uno', 'dos'], onPerfil() {}, onIr() {} };

test('la pantalla de la que se sale se vuelve a crear limpia', () => {
  const estado = alIr(PRIMERO, 'dos');
  expect(estado).toEqual({ actual: 'dos', nuevo: false, inicial: null, vueltas: { uno: 1 } });
  expect(alIr(estado, 'uno').vueltas).toEqual({ uno: 1, dos: 1 });
});

test('pedir un apunte nuevo crea la pantalla otra vez con sus datos', () => {
  const estado = alIr(PRIMERO, 'dos', true, { valor: 1 });
  expect(estado).toEqual({ actual: 'dos', nuevo: true, inicial: { valor: 1 }, vueltas: { uno: 1, dos: 1 } });
});

test('la otra pestaña ya esta dibujada antes de abrirla', async () => {
  const { rerender } = await render(<Pestanas {...comun} estado={PRIMERO} />);
  expect(screen.getByText('pantalla uno')).toBeTruthy();
  expect(montajes).toHaveBeenCalledWith('dos');
  montajes.mockClear();
  await rerender(<Pestanas {...comun} estado={{ ...PRIMERO, actual: 'dos' }} />);
  expect(screen.getByText('pantalla dos')).toBeTruthy();
});

test('un apunte nuevo llega solo a la pantalla que se abre', async () => {
  await render(<Pestanas {...comun} estado={alIr(PRIMERO, 'dos', true, { valor: 7 })} />);
  expect(screen.getByText('pantalla dos nueva 7')).toBeTruthy();
  expect(screen.queryByText('pantalla uno nueva')).toBeNull();
});

test('una pantalla que no es pestaña solo se dibuja al abrirla', async () => {
  await render(<Pestanas {...comun} preparadas={['dos']} estado={{ ...PRIMERO, actual: 'tres' }} />);
  expect(screen.getByText('pantalla uno')).toBeTruthy();
});
