import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificacionProvider } from '../src/componentes/Notificacion';
import { CONSERVAR, conservarDe, gastarAntes, textoConservar, textoGastar } from '../src/conservar';
import { cultivos } from '../src/cultivos';
import { ponerIdioma } from '../src/idioma';
import Cosechas from '../src/pantallas/Cosechas';
import Guia from '../src/pantallas/Guia';
import { fechaLocal } from '../src/util';
import { montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());
afterEach(() => ponerIdioma('es'));

test('la tabla cubre el catálogo menos el garbanzo, que se guarda seco', () => {
  const faltan = Object.keys(cultivos).filter((k) => !CONSERVAR[k]);
  expect(faltan).toEqual(['garbanzo']);
  expect(Object.keys(CONSERVAR).every((k) => cultivos[k])).toBe(true);
});

test('reconoce plurales y otros nombres', () => {
  expect(conservarDe('Tomates')).toBe(CONSERVAR.tomate);
  expect(conservarDe('Planta rara')).toBeNull();
  expect(conservarDe(undefined)).toBeNull();
});

test('explica dónde guardarlo y cómo congelarlo', () => {
  expect(textoConservar('brócoli')).toBe(
    'En la nevera aguanta unos 5 días. Para congelarlo, hiérvelo antes 3 minutos y enfríalo en agua con hielo.',
  );
  expect(textoConservar('Tomate')).toMatch(/fresco y seco aguanta unos 5 días\. Para congelarlo, cocínalo antes\.$/);
  expect(textoConservar('Fresa')).toMatch(/tal cual, lavado y seco\.$/);
  expect(textoConservar('Lechuga')).toMatch(/mejor en fresco\.$/);
  expect(textoConservar('Colirrábano')).toMatch(/1 minuto y/);
  expect(textoConservar('Garbanzo')).toBe('');
  ponerIdioma('en');
  expect(textoConservar('Tomate')).toMatch(/keeps for about 5 days/);
});

test('la fecha para gastarlo solo sale si es para casa y no ha pasado', () => {
  const c = { fecha: '2027-06-01', destino: 'consumo' };
  expect(gastarAntes(c, 'Lechuga', '2027-06-01')).toBe('2027-06-08');
  expect(gastarAntes(c, 'Lechuga', '2027-06-08')).toBe('2027-06-08');
  expect(gastarAntes(c, 'Lechuga', '2027-06-09')).toBeNull();
  expect(gastarAntes({ ...c, destino: 'venta' }, 'Lechuga', '2027-06-01')).toBeNull();
  expect(gastarAntes({ fecha: '' }, 'Lechuga', '2027-06-01')).toBeNull();
  expect(textoGastar(c, 'Lechuga', '2027-06-02')).toBe('Mejor gastarlo antes del 8 de junio');
  expect(textoGastar(c, 'Planta rara', '2027-06-02')).toBe('');
});

const siembras = [{ id: 's1', cultivo: 'Lechuga', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-03-10' }];
const parcelas = [{ id: 'p1', nombre: 'Bancal' }];

test('las tarjetas de cosechas recientes dicen hasta cuándo aguantan', async () => {
  const cosechas = [
    { id: 'c1', siembraId: 's1', fecha: fechaLocal(), kilos: 1 },
    { id: 'c2', siembraId: 's1', fecha: '2026-04-10', kilos: 1 },
  ];
  await montar(<Cosechas />, { siembras, parcelas, cosechas });
  expect(await screen.findAllByText(/^Mejor gastarlo antes del/)).toHaveLength(1);
});

test('al apuntar una cosecha sale cuánto aguanta', async () => {
  await montar(
    <NotificacionProvider>
      <Cosechas />
    </NotificacionProvider>,
    { siembras, parcelas },
  );
  await fireEvent.press(await screen.findByText('Nueva cosecha'));
  await fireEvent.press(screen.getByLabelText(/^Siembra/));
  await fireEvent.press(screen.getByText('Lechuga - Bancal'));
  await fireEvent.changeText(screen.getByLabelText('Kilos'), '1');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(await screen.findByText('En la nevera aguanta unos 7 días.')).toBeTruthy();
});

test('la guía lo explica en cada ficha', async () => {
  await montar(<Guia onCerrar={jest.fn()} />, {});
  await fireEvent.changeText(await screen.findByLabelText('Buscar un cultivo'), 'brocoli');
  expect(screen.getByText(/^En la nevera aguanta unos 5 días/)).toBeTruthy();
});
