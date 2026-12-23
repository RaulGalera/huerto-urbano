import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Inicio from '../src/pantallas/Inicio';
import Cosechas from '../src/pantallas/Cosechas';
import Parcelas from '../src/pantallas/Parcelas';
import Siembras from '../src/pantallas/Siembras';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/util', () => ({ ...jest.requireActual('../src/util'), fechaLocal: () => '2026-09-05' }));

const verano = { id: 'v', nombre: 'Verano 2026', inicio: '2026-03-01', fin: '2026-08-31' };
const otono = { id: 'o', nombre: 'Otoño 2026', inicio: '2026-09-01', fin: '2027-02-28' };
const tomate = { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 'v', fecha: '2026-06-20' };
const espinaca = { id: 's2', cultivo: 'Espinaca', parcelaId: 'p2', temporadaId: 'o', fecha: '2026-09-02' };
const datos = {
  temporadas: [verano, otono],
  parcelas: [
    { id: 'p1', nombre: 'Bancal 1' },
    { id: 'p2', nombre: 'Bancal 2' },
  ],
  siembras: [tomate, espinaca],
  riegos: [{ id: 'r', parcelaId: 'p2', fecha: '2026-09-05' }],
  cosechas: [],
  plagas: [],
  ajustes: {},
};

beforeEach(() => AsyncStorage.clear());

test('el inicio ensena las plantas de la temporada anterior y avisa de regarlas', async () => {
  await montar(<Inicio onIr={jest.fn()} onPerfil={jest.fn()} />, datos);
  expect(await screen.findByText('Tus plantas tienen sed')).toBeTruthy();
  expect(screen.getByLabelText('Ya he regado Bancal 1')).toBeTruthy();
  expect(screen.getByText('Tomate')).toBeTruthy();
  expect(screen.getByText('Espinaca')).toBeTruthy();
});

test('las parcelas dicen lo que tienen plantado de antes', async () => {
  await montar(<Parcelas onIr={jest.fn()} />, datos);
  expect(await screen.findByText('Cultivos: Tomate')).toBeTruthy();
  expect(screen.getByText('Cultivos: Espinaca')).toBeTruthy();
});

test('la lista de siembras junta las de ahora con las que siguen de antes', async () => {
  const sacada = { ...tomate, id: 's0', cultivo: 'Rábano', fecha: '2026-03-10' };
  await montar(<Siembras onIr={jest.fn()} />, { ...datos, siembras: [sacada, tomate, espinaca] });
  expect(await screen.findByText('Ahora en el huerto')).toBeTruthy();
  expect(screen.getByText('Tomate')).toBeTruthy();
  expect(screen.getByText('Espinaca')).toBeTruthy();
  expect(screen.queryByText('Rábano')).toBeNull();
});

test('al cosechar se pregunta la planta si queda mas de una en la tierra', async () => {
  await montar(<Cosechas abrirNuevo onIr={jest.fn()} />, datos);
  await fireEvent.press(await screen.findByLabelText('Siembra: Elegir'));
  expect(screen.getByText('Tomate - Bancal 1')).toBeTruthy();
  expect(screen.getByText('Espinaca - Bancal 2')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Kilos'), '1');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(screen.getByText('Falta rellenar: Siembra')).toBeTruthy();
});

test('lo cosechado ahora de la temporada anterior se ve en la lista', async () => {
  const cosechas = [{ id: 'c1', siembraId: 's1', fecha: '2026-09-04', kilos: 2 }];
  await montar(<Cosechas onIr={jest.fn()} />, { ...datos, cosechas });
  expect(await screen.findByText('Tomate - 2 kg')).toBeTruthy();
});

test('una planta que sigue dando no desaparece del inicio tras la primera cosecha', async () => {
  const onIr = jest.fn();
  const cosechas = [{ id: 'c1', siembraId: 's1', fecha: '2026-09-04', kilos: 2 }];
  await montar(<Inicio onIr={onIr} onPerfil={jest.fn()} />, { ...datos, cosechas });
  expect(await screen.findByText(/Ya está dando cosecha/)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Cosechar Tomate'));
  expect(onIr).toHaveBeenCalledWith('cosechas', true, { vuelve: 'inicio', valores: { siembraId: 's1' } });
});

test('con muchas plantas el inicio ensena cuatro y lleva a verlas todas', async () => {
  const onIr = jest.fn();
  const siembras = Array.from({ length: 6 }, (_, i) => ({ ...espinaca, id: 'e' + i }));
  await montar(<Inicio onIr={onIr} onPerfil={jest.fn()} />, { ...datos, siembras });
  await fireEvent.press(await screen.findByText(/Ver todas mis plantas/));
  expect(onIr).toHaveBeenCalledWith('siembras');
  expect(screen.getAllByText('Espinaca')).toHaveLength(4);
});

test('al empezar temporada las cosechas de la anterior no quedan escondidas', async () => {
  const cosechas = [{ id: 'c1', siembraId: 's1', fecha: '2026-08-28', kilos: 3 }];
  await montar(<Cosechas onIr={jest.fn()} />, { ...datos, cosechas });
  expect(await screen.findByText('Tomate - 3 kg')).toBeTruthy();
});
