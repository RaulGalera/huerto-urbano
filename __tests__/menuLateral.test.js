import { fireEvent, render, screen } from '@testing-library/react-native';
import MenuLateral from '../src/componentes/MenuLateral';
import { CuentaContext } from '../src/contextoCuenta';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const PESTANAS = [
  { clave: 'inicio', texto: 'Inicio', icono: 'home' },
  { clave: 'riegos', texto: 'Riegos', icono: 'water' },
  { clave: 'mas', texto: 'Más', largo: 'Más opciones', icono: 'menu' },
];

function pintar(props) {
  return render(
    <CuentaContext.Provider value={{ usuario: { usuario: 'luis' } }}>
      <MenuLateral pestanas={PESTANAS} marcada="riegos" perfil={false} onIr={() => {}} onPerfil={() => {}} {...props} />
    </CuentaContext.Provider>,
  );
}

function marcadas() {
  return screen.getAllByRole('tab').map((x) => x.props['aria-selected'] ?? x.props.accessibilityState?.selected);
}

test('el menu de PC marca la pantalla abierta y lleva a las demas', async () => {
  const ir = jest.fn();
  await pintar({ onIr: ir });
  expect(marcadas()).toEqual([false, true, false]);
  await fireEvent.press(screen.getByRole('tab', { name: 'Más opciones' }));
  expect(ir).toHaveBeenCalledWith('mas');
});

test('con la cuenta abierta el menu de PC no marca ninguna pantalla', async () => {
  const abrir = jest.fn();
  await pintar({ perfil: true, onPerfil: abrir });
  expect(marcadas()).toEqual([false, false, false]);
  await fireEvent.press(screen.getByText('Mi cuenta'));
  expect(abrir).toHaveBeenCalled();
});
