import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import Formulario from '../src/componentes/Formulario';
import { sugerirCultivos } from '../src/sugerencias';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const campos = [
  {
    clave: 'cultivo',
    etiqueta: 'Cultivo',
    tipo: 'texto',
    obligatorio: true,
    sugerencias: (texto) => sugerirCultivos(texto, 4, 'es'),
  },
  { clave: 'minutos', etiqueta: 'Minutos', tipo: 'numero', rapidos: [5, 10], unidad: 'min' },
];

async function abrir(extra = {}) {
  const acciones = { onGuardar: jest.fn(), onCerrar: jest.fn(), ...extra };
  await render(<Formulario titulo="Prueba" campos={campos} inicial={{ cultivo: '', minutos: '' }} {...acciones} />);
  return acciones;
}

test('sin escribir propone lo que toca este mes y al escribir busca sin acentos', () => {
  const mes = sugerirCultivos('', 4, 'es');
  expect(mes.titulo).toBe('Para sembrar este mes');
  expect(mes.opciones.length).toBeGreaterThan(0);
  expect(mes.opciones.length).toBeLessThanOrEqual(8);
  expect(sugerirCultivos('zana', 4, 'es').opciones).toEqual([{ clave: 'zanahoria', texto: 'Zanahoria' }]);
  expect(sugerirCultivos('raba', 4, 'es').opciones.map((o) => o.clave)).toEqual(['colirrabano', 'rabano']);
  expect(sugerirCultivos('tom', 4, 'en').opciones[0].texto).toBe('Tomato');
  expect(sugerirCultivos('xyz', 4, 'es').opciones).toEqual([]);
});

test('se rellena tocando la sugerencia y la cantidad rápida', async () => {
  const { onGuardar } = await abrir();
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'tomat');
  await fireEvent.press(screen.getByText('Tomate'));
  await fireEvent.press(screen.getByText('10 min'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(onGuardar).toHaveBeenCalledWith({ cultivo: 'Tomate', minutos: 10 });
});

test('el campo que falta queda marcado', async () => {
  const { onGuardar } = await abrir();
  await fireEvent.press(screen.getByText('Guardar'));
  expect(onGuardar).not.toHaveBeenCalled();
  expect(screen.getByText('Falta rellenar: Cultivo')).toBeTruthy();
  expect(screen.getByLabelText('Cultivo').props['aria-invalid']).toBe(true);
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Ajo');
  expect(screen.getByLabelText('Cultivo').props['aria-invalid']).toBeUndefined();
});

test('pregunta antes de perder los cambios', async () => {
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { onCerrar } = await abrir();
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Ajo');
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(onCerrar).not.toHaveBeenCalled();
  const botones = alerta.mock.calls[0][2];
  botones.find((b) => b.text === 'Salir sin guardar').onPress();
  expect(onCerrar).toHaveBeenCalledTimes(1);
  alerta.mockRestore();
});

test('sin cambios se cierra sin preguntar', async () => {
  const { onCerrar } = await abrir();
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(onCerrar).toHaveBeenCalledTimes(1);
});
