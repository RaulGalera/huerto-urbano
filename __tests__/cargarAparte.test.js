import { Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { cargarAparte, cargarEnRatosLibres } from '../src/componentes/cargarAparte';
import * as enElMovil from '../src/pantallas/aparte';
import * as enLaWeb from '../src/pantallas/aparte.web';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function Dentro({ nombre }) {
  return <Text>{'hola ' + nombre}</Text>;
}

test('la web y el movil tienen las mismas pantallas aparte', () => {
  expect(Object.keys(enLaWeb).sort()).toEqual(Object.keys(enElMovil).sort());
});

test('enseña que esta abriendo y despues la pantalla, y la siguiente vez sale directa', async () => {
  let llegar;
  const importar = jest.fn(() => new Promise((r) => (llegar = r)));
  const Aparte = cargarAparte(importar);
  const { unmount } = await render(<Aparte nombre="uno" onCerrar={() => {}} />);
  expect(screen.getByText('Abriendo')).toBeTruthy();
  await act(async () => llegar({ default: Dentro }));
  expect(screen.getByText('hola uno')).toBeTruthy();
  await unmount();
  await render(<Aparte nombre="dos" onCerrar={() => {}} />);
  expect(screen.getByText('hola dos')).toBeTruthy();
  expect(importar).toHaveBeenCalledTimes(1);
});

test('si no se puede descargar lo dice, deja volver y deja reintentar', async () => {
  const importar = jest.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValue({ default: Dentro });
  const Aparte = cargarAparte(importar);
  const cerrar = jest.fn();
  await render(<Aparte nombre="uno" onCerrar={cerrar} />);
  expect(await screen.findByText('No se ha podido abrir')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Volver'));
  expect(cerrar).toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Reintentar'));
  expect(await screen.findByText('hola uno')).toBeTruthy();
});

test('dentro de otra pantalla el fallo sale sin abrir una ventana', async () => {
  const Aparte = cargarAparte(() => Promise.reject(new Error('sin red')));
  await render(<Aparte incrustado onCerrar={() => {}} />);
  expect(await screen.findByText('Reintentar')).toBeTruthy();
  expect(screen.queryByText('No se ha podido abrir')).toBeNull();
});

test('en ratos libres las descarga de una en una y un fallo no para a las demas', async () => {
  const orden = [];
  const pantalla = (nombre, falla) => ({
    cargar: async () => {
      orden.push(nombre);
      if (falla) throw new Error('sin red');
    },
  });
  const libre = jest.fn((seguir) => seguir());
  await cargarEnRatosLibres([pantalla('a'), pantalla('b', true), pantalla('c')], libre);
  expect(orden).toEqual(['a', 'b', 'c']);
  expect(libre).toHaveBeenCalledTimes(3);
});
