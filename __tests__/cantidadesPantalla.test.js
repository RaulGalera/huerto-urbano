import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Calendario from '../src/pantallas/Calendario';
import { cultivosParaCalcular } from '../src/cantidades';
import { nombreFicha } from '../src/guia';
import { fechaLocal } from '../src/util';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

async function montarCantidades(datos, onIr = jest.fn()) {
  await montar(<Calendario onCerrar={jest.fn()} onIr={onIr} />, datos);
  await fireEvent.press(await screen.findByText('¿Cuánto siembro?'));
}

const parcelas = [{ id: 'p1', nombre: 'Bancal', metros: 2 }];

test('sin nada marcado explica qué hacer', async () => {
  await montarCantidades({ parcelas });
  expect(await screen.findByText(/^Marca abajo lo que os gusta comer/)).toBeTruthy();
});

test('al marcar cultivos y cambiar las personas se recalcula y avisa si no cabe', async () => {
  await montarCantidades({ parcelas });
  await fireEvent.press(await screen.findByLabelText('Tomate'));
  expect(screen.getByLabelText('Plantas de Tomate: 6')).toBeTruthy();
  expect(screen.getByText(/Te cabe todo\./)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Añadir uno: Personas'));
  expect(screen.getByLabelText('Plantas de Tomate: 9')).toBeTruthy();
  expect(screen.getByText(/No te cabe todo a la vez\./)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Quitar uno: Plantas de Tomate'));
  expect(screen.getByLabelText('Plantas de Tomate: 8')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tomate'));
  expect(screen.queryByLabelText(/^Plantas de Tomate/)).toBeNull();
});

test('se busca un cultivo por su nombre sin perder los marcados', async () => {
  await montarCantidades({ parcelas });
  await fireEvent.press(await screen.findByLabelText('Tomate'));
  await fireEvent.changeText(screen.getByLabelText('Buscar un cultivo'), 'rabano');
  expect(screen.getByLabelText('Rábano')).toBeTruthy();
  expect(screen.queryByLabelText('Tomate')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Buscar un cultivo'), 'xyz');
  expect(screen.getByText('No hay ningún cultivo con ese nombre.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Buscar un cultivo'), '');
  expect(screen.getByLabelText('Plantas de Tomate: 6')).toBeTruthy();
});

test('salen marcados los cultivos que ya has sembrado', async () => {
  const siembras = [{ id: 's1', cultivo: 'Zanahorias', fecha: '2025-03-01' }];
  await montarCantidades({ siembras });
  expect(await screen.findByLabelText('Plantas de Zanahoria: 60')).toBeTruthy();
  expect(screen.getByText(/^Pon los metros de tus parcelas/)).toBeTruthy();
});

test('lo que está en época se siembra con la cantidad calculada', async () => {
  const onIr = jest.fn();
  const [ahora] = cultivosParaCalcular({ ajustes: { zona: 'calida' } }, fechaLocal(), true);
  const nombre = nombreFicha(ahora.clave);
  await montarCantidades({ ajustes: { zona: 'calida' } }, onIr);
  await fireEvent.press(await screen.findByLabelText(nombre));
  await fireEvent.press(screen.getByLabelText('Sembrar ' + nombre));
  expect(onIr).toHaveBeenCalledWith('siembras', true, {
    valores: { cultivo: nombre, cantidad: expect.any(Number) },
  });
});

test('lo marcado sigue ahí al mirar el calendario y volver', async () => {
  await montarCantidades({ parcelas });
  await fireEvent.press(await screen.findByLabelText('Tomate'));
  await fireEvent.press(screen.getByLabelText('Añadir uno: Personas'));
  await fireEvent.press(screen.getByLabelText('Quitar uno: Plantas de Tomate'));
  await fireEvent.press(screen.getByText('Todos los cultivos'));
  expect(screen.queryByText('¿Cuántos sois en casa?')).toBeNull();
  await fireEvent.press(screen.getByText('¿Cuánto siembro?'));
  expect(screen.getByLabelText('Personas: 3')).toBeTruthy();
  expect(screen.getByLabelText('Plantas de Tomate: 8')).toBeTruthy();
});
