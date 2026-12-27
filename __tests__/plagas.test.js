import { Alert } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { leer, montar as montarCon } from './ayuda/montar';
import Plagas, { datoResultado } from '../src/pantallas/Plagas';
import Parcelas from '../src/pantallas/Parcelas';
import Mas from '../src/pantallas/Mas';
import { ponerIdioma } from '../src/idioma';
import { ponerTema } from '../src/estilos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const base = {
  temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' }],
  parcelas: [
    { id: 'p1', nombre: 'Bancal Norte' },
    { id: 'p2', nombre: 'Bancal Sur' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-10' },
    { id: 's2', cultivo: 'Lechuga', parcelaId: 'p2', temporadaId: 't1', fecha: '2001-04-01' },
  ],
  riegos: [],
  cosechas: [],
  plagas: [
    {
      id: 'g1',
      parcelaId: 'p1',
      siembraId: 's1',
      fecha: '2001-05-01',
      clase: 'plaga',
      problema: 'Pulgón',
      tratamiento: 'Jabón potásico',
      resultado: 'bien',
    },
    { id: 'g2', parcelaId: 'p2', fecha: '2001-05-03', clase: 'enfermedad', problema: 'Oídio' },
  ],
  ajustes: {},
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
  ponerIdioma('es');
});

test('lista las plagas con su planta, tratamiento y resultado', async () => {
  await montarCon(<Plagas />, base);
  expect(await screen.findByText('Pulgón - Tomate')).toBeTruthy();
  expect(screen.getByText('Tratamiento: Jabón potásico')).toBeTruthy();
  expect(screen.getByText('Funcionó')).toBeTruthy();
  expect(screen.getByText('Oídio')).toBeTruthy();
  expect(screen.getByText('Sin tratamiento')).toBeTruthy();
  expect(screen.getByText('Sin saber aún')).toBeTruthy();
  expect(screen.getByText('2 registros - 1 sin resolver')).toBeTruthy();
});

test('apunta una plaga nueva de toda la parcela', async () => {
  await montarCon(<Plagas abrirNuevo />, base);
  await fireEvent.press(await screen.findByLabelText('Parcela: Elegir'));
  await fireEvent.press(screen.getAllByText('Bancal Sur').at(-1));
  await fireEvent.changeText(screen.getByLabelText('¿Qué has visto?'), 'Caracoles');
  await fireEvent.changeText(screen.getByLabelText('Tratamiento aplicado'), 'Cerveza');
  await fireEvent.press(screen.getByText('A medias'));
  await fireEvent.press(screen.getByText('Guardar'));
  await waitFor(() => expect(leer().plagas).toHaveLength(3));
  const nueva = leer().plagas.find((p) => p.problema === 'Caracoles');
  expect(nueva).toMatchObject({ parcelaId: 'p2', clase: 'plaga', tratamiento: 'Cerveza', resultado: 'regular' });
});

test('pide lo que se ha visto y no deja meter codigo', async () => {
  await montarCon(<Plagas abrirNuevo />, base);
  await fireEvent.press(await screen.findByLabelText('Parcela: Elegir'));
  await fireEvent.press(screen.getAllByText('Bancal Norte').at(-1));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(screen.getByText('Falta rellenar: ¿Qué has visto?')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('¿Qué has visto?'), '<script>');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(screen.getByText(/^¿Qué has visto\? no puede llevar/)).toBeTruthy();
  expect(leer().plagas).toHaveLength(2);
});

test('no deja elegir una planta de otra parcela', async () => {
  await montarCon(<Plagas abrirNuevo />, base);
  await fireEvent.press(await screen.findByLabelText('Parcela: Elegir'));
  await fireEvent.press(screen.getAllByText('Bancal Norte').at(-1));
  await fireEvent.press(screen.getByLabelText('Planta afectada: Toda la parcela'));
  await fireEvent.press(screen.getByText(/^Lechuga/));
  await fireEvent.changeText(screen.getByLabelText('¿Qué has visto?'), 'Mosca blanca');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(screen.getByText('Esa planta está en otra parcela')).toBeTruthy();
});

test('borrar una parcela borra sus plagas', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => {
    botones.find((b) => b.style === 'destructive').onPress();
  });
  await montarCon(<Parcelas />, base);
  await fireEvent.press(await screen.findByText('Bancal Norte'));
  await fireEvent.press(screen.getByText('Borrar'));
  await waitFor(() => expect(screen.queryByText('Bancal Norte')).toBeNull());
  expect(leer().plagas.map((p) => p.id)).toEqual(['g2']);
});

test('se llega desde Mas', async () => {
  const onIr = jest.fn();
  await montarCon(<Mas onIr={onIr} onPerfil={() => {}} />, base);
  await fireEvent.press(await screen.findByText('Plagas y tratamientos'));
  expect(onIr).toHaveBeenCalledWith('plagas');
});

test('datoResultado traduce y no falla con valores raros', () => {
  ponerIdioma('en');
  expect(datoResultado('mal').texto).toBe('It did not work');
  ponerIdioma('es');
  expect(datoResultado('otro')).toBeNull();
});

test('en modo sencillo si funciono se pregunta al editar, no al apuntarla', async () => {
  ponerTema('claro', 'normal', true);
  await montarCon(<Plagas abrirNuevo />, base);
  expect(await screen.findByLabelText('¿Qué has visto?')).toBeTruthy();
  expect(screen.queryByText('¿Funcionó?')).toBeNull();
  expect(screen.queryByLabelText('Notas')).toBeNull();
  await screen.unmount();
  await montarCon(<Plagas />, base);
  await fireEvent.press(await screen.findByText('Oídio'));
  expect(screen.getByText('¿Funcionó?')).toBeTruthy();
  ponerTema('claro', 'normal', false);
});
