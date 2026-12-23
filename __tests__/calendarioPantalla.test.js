import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Calendario from '../src/pantallas/Calendario';
import Mas from '../src/pantallas/Mas';
import { sumarDias } from '../src/cultivos';
import { fechaLocal } from '../src/util';
import { montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const siembras = [
  {
    id: 's1',
    cultivo: 'Tomate',
    variedad: 'Raf',
    parcelaId: 'p1',
    temporadaId: 't1',
    fecha: sumarDias(fechaLocal(), -5),
  },
];
const datos = { temporadas: [], parcelas: [], siembras };

test('mi huerto enseña mis siembras y los próximos meses', async () => {
  await montar(<Calendario onCerrar={jest.fn()} onIr={jest.fn()} />, datos);
  expect(await screen.findByText('¿Qué meses tendrás cosecha?')).toBeTruthy();
  expect(screen.getByLabelText(/^Tomate Raf, sembrado el .*, cosecha hacia el/)).toBeTruthy();
});

test('sin siembras lo dice', async () => {
  await montar(<Calendario onCerrar={jest.fn()} onIr={jest.fn()} />, {});
  expect(await screen.findByText('Este año no hay siembras apuntadas.')).toBeTruthy();
});

test('en todos los cultivos se elige un mes y se abre el detalle', async () => {
  await montar(<Calendario onCerrar={jest.fn()} onIr={jest.fn()} />, datos);
  await fireEvent.press(await screen.findByText('Todos los cultivos'));
  expect(screen.getByText('50 cultivos')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Ver solo enero'));
  expect(screen.getByText(/cultivos en enero$/)).toBeTruthy();
  expect(screen.queryByLabelText('Tomate')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Ver solo enero'));
  await fireEvent.press(screen.getByLabelText('Tomate'));
  expect(screen.getByText(/^Se siembra en febrero, marzo, abril, mayo\. Se cosecha en abril/)).toBeTruthy();
});

test('desde el calendario se va a sembrar con el cultivo puesto', async () => {
  const onCerrar = jest.fn();
  const onIr = jest.fn();
  const mes = new Date().getMonth() + 1;
  const { filasCultivos } = require('../src/calendarioAnual');
  const { zonaDe } = require('../src/clima');
  const { nombreFicha } = require('../src/guia');
  const fila = filasCultivos(zonaDe({}), 2026).find((f) => f.siembra.includes(mes));
  const nombre = nombreFicha(fila.clave);
  await montar(<Calendario onCerrar={onCerrar} onIr={onIr} />, {});
  await fireEvent.press(await screen.findByText('Todos los cultivos'));
  await fireEvent.press(screen.getByLabelText(nombre));
  await fireEvent.press(screen.getByLabelText('Sembrar ' + nombre));
  expect(onCerrar).toHaveBeenCalled();
  expect(onIr).toHaveBeenCalledWith('siembras', true, { valores: { cultivo: nombre } });
});

test('en Más solo sale en el modo completo', async () => {
  await montar(<Mas onIr={jest.fn()} />, datos, { modo: 'completo' });
  await fireEvent.press(await screen.findByLabelText('Calendario del año'));
  expect(screen.getByRole('header', { name: 'Calendario del año' })).toBeTruthy();
  await screen.unmount();
  await montar(<Mas onIr={jest.fn()} />, datos, { modo: 'sencillo' });
  await screen.findByLabelText('Guía de cultivos');
  expect(screen.queryByLabelText('Calendario del año')).toBeNull();
});
