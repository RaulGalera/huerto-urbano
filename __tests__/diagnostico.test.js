import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ponerIdioma } from '../src/idioma';
import Plagas from '../src/pantallas/Plagas';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const datos = {
  temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' }],
  parcelas: [
    { id: 'p1', nombre: 'Norte' },
    { id: 'p2', nombre: 'Sur' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-10' },
    { id: 's2', cultivo: 'Lechuga', parcelaId: 'p2', temporadaId: 't1', fecha: '2001-04-01' },
    { id: 's3', cultivo: 'Lechuga', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-01' },
    { id: 's4', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 'vieja', fecha: '1999-03-01' },
  ],
  riegos: [],
  cosechas: [],
  plagas: [],
};

beforeEach(async () => {
  await AsyncStorage.clear();
  ponerIdioma('es');
});

async function abrir(extra = {}) {
  const onIr = jest.fn();
  await montar(<Plagas onIr={onIr} />, { ...datos, ...extra });
  await fireEvent.press(await screen.findByText('¿Qué le pasa?'));
  return onIr;
}

test('de los síntomas al registro relleno', async () => {
  const onIr = await abrir();
  await fireEvent.press(screen.getByText('Tomate'));
  await fireEvent.press(screen.getByLabelText('Mosquitas blancas que vuelan al mover la planta'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  expect(screen.getByText('Plaga - coincide en 1 de 1')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Apuntarlo: Mosca blanca'));
  expect(onIr).toHaveBeenCalledWith('plagas', true, {
    valores: {
      clase: 'plaga',
      problema: 'Mosca blanca',
      tratamiento: 'Trampas amarillas y jabón potásico',
      siembraId: 's1',
      parcelaId: 'p1',
    },
  });
});

test('distingue las siembras repetidas y no enseña las de otras temporadas', async () => {
  await abrir();
  expect(screen.getByText('Lechuga (Norte)')).toBeTruthy();
  expect(screen.getByText('Lechuga (Sur)')).toBeTruthy();
  expect(screen.queryByText('Ajo')).toBeNull();
});

test('al cambiar de planta se borra lo marcado', async () => {
  await abrir();
  await fireEvent.press(screen.getByText('Tomate'));
  await fireEvent.press(screen.getByLabelText('Mancha oscura y seca en la punta del fruto'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  expect(screen.getByText('Falta de calcio en el fruto (peseta)')).toBeTruthy();
  expect(screen.queryByText('Apuntarlo')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Volver'));
  expect(screen.getByText('Ver qué puede ser')).toBeTruthy();
  await fireEvent.press(screen.getByText('Lechuga (Sur)'));
  expect(screen.getByText('Marca al menos una cosa')).toBeTruthy();
  expect(screen.queryByLabelText('Mancha oscura y seca en la punta del fruto')).toBeNull();
});

test('sin siembras se puede consultar igual, también en inglés', async () => {
  ponerIdioma('en');
  await montar(<Plagas onIr={jest.fn()} />, { ...datos, siembras: [] }, { idioma: 'en' });
  await fireEvent.press(await screen.findByText("What's wrong?"));
  await fireEvent.press(screen.getByLabelText('White powder on top'));
  await fireEvent.press(screen.getByText('See what it could be'));
  expect(screen.getByText('Powdery mildew')).toBeTruthy();
});

test('con muchas siembras se elige por cultivo y no se da por hecha la parcela', async () => {
  const siembras = Array.from({ length: 30 }, (_, i) => ({
    ...datos.siembras[i % 2],
    id: 'm' + i,
  }));
  const onIr = await abrir({ siembras });
  expect(screen.getAllByText('Tomate')).toHaveLength(1);
  await fireEvent.press(screen.getByText('Tomate'));
  await fireEvent.press(screen.getByLabelText('Polvo blanco por encima'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  await fireEvent.press(screen.getByLabelText('Apuntarlo: Oídio'));
  expect(onIr.mock.calls[0][2].valores).toEqual({ clase: 'enfermedad', problema: 'Oídio', tratamiento: 'Azufre' });
});

test('sin parcelas se puede consultar pero no apuntar', async () => {
  await abrir({ parcelas: [], siembras: [] });
  await fireEvent.press(screen.getByLabelText('Polvo blanco por encima'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  expect(screen.getByText('Oídio')).toBeTruthy();
  expect(screen.queryByText('Apuntarlo')).toBeNull();
});
