import { act, fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { marcadasAlAbrir, moverFecha, propuestas, temporadaDestino, temporadasOrigen } from '../src/repetir';
import { leer, montar } from './ayuda/montar';
import { NotificacionProvider } from '../src/componentes/Notificacion';
import Siembras from '../src/pantallas/Siembras';
import { useDatos } from '../src/datos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/util', () => ({ ...jest.requireActual('../src/util'), fechaLocal: () => '2026-04-10' }));

const HOY = '2026-04-10';
const primavera25 = { id: 'p25', nombre: 'Primavera 2025', inicio: '2025-03-01', fin: '2025-08-31' };
const otono25 = { id: 'o25', nombre: 'Otoño 2025', inicio: '2025-09-01', fin: '2026-02-28' };
const primavera26 = { id: 'p26', nombre: 'Primavera 2026', inicio: '2026-03-01', fin: '2026-08-31' };

const datos = {
  temporadas: [primavera25, otono25, primavera26],
  parcelas: [
    { id: 'a', nombre: 'Bancal 1' },
    { id: 'b', nombre: 'Bancal 2' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'a', temporadaId: 'p25', fecha: '2025-04-20', cantidad: 6, notas: 'x' },
    { id: 's2', cultivo: 'Rábano', parcelaId: 'b', temporadaId: 'p25', fecha: '2025-03-15' },
    { id: 's3', cultivo: 'Lechugas', parcelaId: 'b', temporadaId: 'p25', fecha: '2025-04-01', cantidad: 10 },
    { id: 's4', cultivo: 'Ajo', parcelaId: 'b', temporadaId: 'o25', fecha: '2025-11-02', cantidad: 30 },
    { id: 's5', cultivo: 'Lechuga', parcelaId: 'a', temporadaId: 'p26', fecha: '2026-04-02', cantidad: 5 },
  ],
  riegos: [],
  cosechas: [],
  plagas: [],
  ajustes: {},
};
const pedir = (origen, rotar) => propuestas(datos, { origen, destino: primavera26, hoy: HOY, rotar });

beforeEach(() => AsyncStorage.clear());

test('copia a la temporada actual o a la siguiente', () => {
  expect(temporadaDestino(datos, HOY).id).toBe('p26');
  expect(temporadaDestino(datos, '2024-01-01').id).toBe('p25');
  expect(temporadaDestino(datos, '2030-01-01')).toBeNull();
  expect(temporadasOrigen(datos, null)).toEqual([]);
});

test('ofrece primero la misma epoca del anio', () => {
  expect(temporadasOrigen(datos, primavera26).map((x) => x.id)).toEqual(['p25', 'o25']);
  expect(temporadasOrigen(datos, primavera25)).toEqual([]);
});

test('pone el mismo dia del anio si cae en la temporada', () => {
  expect(moverFecha('2025-04-20', primavera26, HOY)).toBe('2026-04-20');
  expect(moverFecha('2025-11-02', primavera26, HOY)).toBe(HOY);
  expect(moverFecha('2025-11-02', primavera26, '2025-12-01')).toBe('2026-03-01');
  expect(moverFecha('2025-01-20', { inicio: '2026-09-01', fin: '2027-02-28' }, HOY)).toBe('2027-01-20');
  expect(moverFecha('2024-02-29', { inicio: '2025-09-01', fin: '2026-02-28' }, HOY)).toBe('2026-02-28');
  expect(moverFecha('2025-04-20', { inicio: '2026-03-01' }, HOY)).toBe('2026-04-20');
});

test('cambia de parcela solo si repite familia', () => {
  const con = pedir(primavera25, true).find((x) => x.clave === 's1');
  expect(con.siembra).toEqual({
    cultivo: 'Tomate',
    parcelaId: 'b',
    temporadaId: 'p26',
    fecha: '2026-04-20',
    cantidad: 6,
    notas: 'x',
  });
  expect(con.avisos).toEqual([]);
  const sin = pedir(primavera25, false).find((x) => x.clave === 's1');
  expect(sin.siembra.parcelaId).toBe('a');
  expect(sin.avisos).toEqual(['familia']);
});

test('la variedad se repite tambien', () => {
  const con = { ...datos, siembras: datos.siembras.map((s) => (s.id === 's1' ? { ...s, variedad: 'Raf' } : s)) };
  const lista = propuestas(con, { origen: primavera25, destino: primavera26, hoy: '2026-03-20', rotar: false });
  expect(lista.find((x) => x.clave === 's1').siembra.variedad).toBe('Raf');
});

test('no marca lo que ya esta sembrado ni lo que esta fuera de epoca', () => {
  const lista = pedir(primavera25, true);
  expect(lista.find((x) => x.clave === 's3').avisos).toContain('repetida');
  expect(marcadasAlAbrir(lista)).toEqual(['s2', 's1']);
  const ajo = pedir(otono25, true);
  expect(ajo[0].avisos).toContain('epoca');
  expect(marcadasAlAbrir(ajo)).toEqual([]);
});

test('desde Siembras se repiten las elegidas y se puede deshacer', async () => {
  await montar(
    <NotificacionProvider>
      <Siembras />
    </NotificacionProvider>,
    datos,
  );
  await fireEvent.press(await screen.findByLabelText('Repetir siembras de otra temporada'));
  expect(screen.getByText('Antes estaba en Bancal 1.')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Rábano, Bancal 1, 15/03/2026'));
  await fireEvent.press(screen.getByText('Apuntar 1 siembra'));
  expect(leer().siembras).toHaveLength(6);
  expect(leer().siembras[5]).toMatchObject({ cultivo: 'Tomate', parcelaId: 'b', fecha: '2026-04-20', cantidad: 6 });
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(leer().siembras).toHaveLength(5);
});

test('se puede elegir otra temporada y sin nada marcado no se apunta', async () => {
  await montar(<Siembras />, datos);
  await fireEvent.press(await screen.findByLabelText('Repetir siembras de otra temporada'));
  await fireEvent.press(screen.getByText('Otoño 2025'));
  expect(screen.getByText('Fuera de época en esa fecha.')).toBeTruthy();
  await fireEvent.press(screen.getByText('Apuntar 0 siembras'));
  expect(leer().siembras).toHaveLength(5);
});

test('sin temporadas anteriores no sale el boton', async () => {
  await montar(<Siembras />, { ...datos, temporadas: [primavera26], siembras: [datos.siembras[4]] });
  expect(await screen.findByText('Lechuga')).toBeTruthy();
  expect(screen.queryByLabelText('Repetir siembras de otra temporada')).toBeNull();
});

test('si se borran las temporadas con la lista abierta no falla', async () => {
  let acciones;
  const Espia = () => {
    acciones = useDatos();
    return null;
  };
  await montar(
    <>
      <Espia />
      <Siembras />
    </>,
    datos,
  );
  await fireEvent.press(await screen.findByLabelText('Repetir siembras de otra temporada'));
  expect(screen.getByLabelText('Rábano, Bancal 1, 15/03/2026')).toBeTruthy();
  await act(async () => acciones.borrar('temporadas', 'p25'));
  expect(screen.queryByLabelText('Rábano, Bancal 1, 15/03/2026')).toBeNull();
  expect(screen.getByLabelText(/^Ajo, /)).toBeTruthy();
  await act(async () => acciones.borrar('temporadas', 'o25'));
  expect(screen.queryByLabelText(/^Ajo, /)).toBeNull();
  expect(screen.queryByLabelText('Repetir siembras de otra temporada')).toBeNull();
});

test('si la temporada ha acabado se repite en una nueva y deshacer la quita', async () => {
  await montar(
    <NotificacionProvider>
      <Siembras />
    </NotificacionProvider>,
    { ...datos, temporadas: [primavera25, otono25] },
  );
  await fireEvent.press(await screen.findByLabelText('Repetir siembras de otra temporada'));
  await fireEvent.press(screen.getByText(/^Apuntar \d siembras?$/));
  const { temporadas, siembras } = leer();
  expect(temporadas).toHaveLength(3);
  expect(temporadas[2]).toMatchObject({ inicio: '2026-03-01', fin: '2026-08-31' });
  expect(siembras.length).toBeGreaterThan(5);
  expect(siembras.slice(5).every((s) => s.temporadaId === temporadas[2].id)).toBe(true);
  await fireEvent.press(screen.getByText('Deshacer'));
  expect(leer().temporadas).toHaveLength(2);
  expect(leer().siembras).toHaveLength(5);
});

test('al rotar reparte las plantas entre las parcelas libres', () => {
  const parcelas = ['a', 'b', 'c', 'd'].map((id) => ({ id, nombre: id }));
  const siembras = ['Tomate', 'Lechuga', 'Zanahoria'].map((cultivo, i) => ({
    id: 's' + i,
    cultivo,
    parcelaId: 'd',
    temporadaId: 'p25',
    fecha: '2025-04-1' + i,
  }));
  const lista = propuestas(
    { ...datos, parcelas, siembras, temporadas: [primavera25, primavera26] },
    { origen: primavera25, destino: primavera26, hoy: HOY, rotar: true },
  );
  expect(new Set(lista.map((x) => x.siembra.parcelaId)).size).toBe(3);
});

test('las que se pueden repetir ya salen antes que las que no', async () => {
  await montar(<Siembras />, datos);
  await fireEvent.press(await screen.findByLabelText('Repetir siembras de otra temporada'));
  const marcadas = screen
    .getAllByRole('checkbox')
    .slice(1)
    .map((x) => x.props.accessibilityState.checked);
  expect(marcadas).toContain(true);
  expect(marcadas).toEqual([...marcadas].sort((a, b) => b - a));
});
