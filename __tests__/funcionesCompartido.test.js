import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HuertoActivo } from '../src/compartir';
import { CuentaContext } from '../src/contextoCuenta';
import { DatosProvider, useDatos } from '../src/datos';
import { crearDatosEjemplo } from '../src/ejemplo';
import Calendario from '../src/pantallas/Calendario';
import Diario from '../src/pantallas/Diario';
import Etiquetas from '../src/pantallas/Etiquetas';
import FichaParcela from '../src/pantallas/FichaParcela';
import Plagas from '../src/pantallas/Plagas';
import { fechaLocal } from '../src/util';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const ajeno = { ...crearDatosEjemplo(fechaLocal()), perfil: null, ajustes: {} };
const onIr = jest.fn();

beforeEach(async () => {
  await AsyncStorage.clear();
  onIr.mockClear();
  process.env.EXPO_PUBLIC_WEB_URL = 'https://huerto.example';
});

afterEach(() => delete process.env.EXPO_PUBLIC_WEB_URL);

function Cargado({ children }) {
  return useDatos().cargado ? children : null;
}

async function enHuertoAjeno(hijo, servidor = ajeno) {
  let elegirFuera;
  const nube = {
    api: async (metodo, ruta, cuerpo) =>
      metodo === 'GET' ? JSON.parse(JSON.stringify(ruta.includes('huerto=') ? servidor : { ajustes: {} })) : cuerpo,
  };
  await render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'luis' } }}>
      <HuertoActivo>
        {(huerto, elegir) => {
          elegirFuera = elegir;
          return (
            <DatosProvider key={huerto ? huerto.id : 'mio'} usuarioId="u1" huerto={huerto} onSinAcceso={jest.fn()}>
              {huerto ? <Cargado>{hijo}</Cargado> : null}
            </DatosProvider>
          );
        }}
      </HuertoActivo>
    </CuentaContext.Provider>,
  );
  await act(async () => elegirFuera({ id: 'ana', nombre: 'Ana' }));
}

test('el calendario dice que es el huerto abierto y no el tuyo', async () => {
  await enHuertoAjeno(<Calendario onCerrar={jest.fn()} onIr={onIr} />);
  expect(await screen.findByText('Este huerto')).toBeTruthy();
  expect(screen.queryByText('Mi huerto')).toBeNull();
});

test('el diario y cuánto siembro usan los datos del huerto abierto', async () => {
  await enHuertoAjeno(<Diario onCerrar={jest.fn()} />);
  expect(await screen.findByText(/^Primera cosecha de Tomate Cherry/)).toBeTruthy();
  await screen.unmount();
  await enHuertoAjeno(<Calendario onCerrar={jest.fn()} onIr={onIr} />);
  await fireEvent.press(await screen.findByText('¿Cuánto siembro?'));
  expect(await screen.findByText(/de 17 m2/)).toBeTruthy();
});

test('un miembro puede averiguar un problema y apuntarlo', async () => {
  await enHuertoAjeno(<Plagas onIr={onIr} />);
  await fireEvent.press(await screen.findByText('¿Qué le pasa?'));
  await fireEvent.press(screen.getByLabelText('Polvo blanco por encima'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  await fireEvent.press(screen.getByLabelText('Apuntarlo: Oídio'));
  expect(onIr).toHaveBeenCalledWith('plagas', true, expect.anything());
});

test('la etiqueta de una parcela compartida abre su ficha', async () => {
  await enHuertoAjeno(<FichaParcela id={ajeno.parcelas[1].id} onCerrar={jest.fn()} onIr={onIr} />);
  expect(await screen.findByText('Bancal 2')).toBeTruthy();
  expect(screen.getByText('Ya he regado')).toBeTruthy();
});

test('sin parcelas, las etiquetas no mandan a crearlas a quien no es el dueño', async () => {
  await enHuertoAjeno(<Etiquetas onCerrar={jest.fn()} onIr={onIr} />, { ...ajeno, parcelas: [] });
  expect(await screen.findByText(/Este huerto todavía no tiene parcelas/)).toBeTruthy();
  expect(screen.queryByText('Crear mi parcela')).toBeNull();
});
