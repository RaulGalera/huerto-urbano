import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import Casilla from '../src/componentes/Casilla';
import Chips from '../src/componentes/Chips';
import FilaChips from '../src/componentes/FilaChips';
import { BotonFiltros, Pastillas } from '../src/componentes/Filtros';
import { estiloChip } from '../src/estilos';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const alto = (boton) => {
  const e = StyleSheet.flatten(boton.props.style);
  return e.minHeight || e.height;
};

test('los botones de opciones se pueden tocar con comodidad', async () => {
  expect(estiloChip(false).caja.minHeight).toBeGreaterThanOrEqual(44);
  await render(<Chips opciones={[{ id: 'a', texto: 'A' }]} valor="a" onCambiar={() => {}} />);
  expect(alto(screen.getByRole('button'))).toBeGreaterThanOrEqual(44);
});

test('los filtros puestos se quitan con un boton grande', async () => {
  const filtros = [{ clave: 'x', opciones: [{ id: '1', texto: 'Bancal' }] }];
  await render(
    <>
      <Pastillas filtros={filtros} valores={{ x: '1' }} onQuitar={() => {}} />
      <BotonFiltros cuantos={1} onPress={() => {}} />
    </>,
  );
  screen.getAllByRole('button').forEach((b) => expect(alto(b)).toBeGreaterThanOrEqual(44));
});

test('las casillas se pueden tocar con comodidad', async () => {
  await render(<Casilla marcada texto="Tomate" onCambiar={() => {}} />);
  expect(alto(screen.getByRole('checkbox'))).toBeGreaterThanOrEqual(44);
});

test('las opciones que no caben bajan a otra linea en vez de esconderse', async () => {
  await render(
    <FilaChips>
      <Text>Una</Text>
    </FilaChips>,
  );
  expect(StyleSheet.flatten(screen.toJSON().props.style).flexWrap).toBe('wrap');
});

test('el interlineado crece con el tamano del texto', () => {
  const { readdirSync, readFileSync } = require('fs');
  const { join } = require('path');
  const fijos = ['pantallas', 'componentes'].flatMap((carpeta) => {
    const ruta = join(__dirname, '..', 'src', carpeta);
    return readdirSync(ruta).filter(
      (f) => f.endsWith('.js') && /lineHeight: \d/.test(readFileSync(join(ruta, f), 'utf8')),
    );
  });
  expect(fijos).toEqual([]);
});
