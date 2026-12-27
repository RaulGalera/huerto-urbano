import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sumarDias } from '../src/cultivos';
import { mandarCompatible } from '../src/compatibilidad';
import { ErrorNube } from '../src/nube';
import { propuestas } from '../src/repetir';
import { fechaLocal, verFecha } from '../src/util';
import Siembras from '../src/pantallas/Siembras';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const datos = {
  temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2020-01-01' }],
  parcelas: [{ id: 'p1', nombre: 'Bancal' }],
  siembras: [],
  semillas: [],
};
const abrir = (valores, extra = {}) => montar(<Siembras abrirNuevo inicial={{ valores }} />, { ...datos, ...extra });
const dentroDe = (dias) => 'Cosecha estimada: ' + verFecha(sumarDias(fechaLocal(), dias));

test('al decir semilla o plantel cambia la fecha y se guarda', async () => {
  await abrir({ cultivo: 'Tomate' });
  expect(await screen.findByText(/^La semilla tarda más/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Semilla'));
  expect(screen.getByText(dentroDe(130))).toBeTruthy();
  await fireEvent.press(screen.getByText('Plantel (planta pequeña)'));
  expect(screen.getByText(dentroDe(80))).toBeTruthy();
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras[0].origen).toBe('plantel');
});

test('con un sobre tuyo ya sale semilla', async () => {
  await abrir({ cultivo: 'Tomate' }, { semillas: [{ id: 'a', cultivo: 'Tomate', cantidad: 9 }] });
  expect(await screen.findByText(dentroDe(130))).toBeTruthy();
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras[0].origen).toBe('semilla');
});

test('no se pregunta en lo que se siembra directamente ni se guarda', async () => {
  await abrir({ cultivo: 'Rábano', origen: 'semilla' });
  expect(await screen.findByText('Guardar')).toBeTruthy();
  expect(screen.queryByText('¿Qué has puesto?')).toBeNull();
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras[0].origen).toBeUndefined();
});

test('al repetir la temporada se conserva', () => {
  const temporadas = [
    { id: 't1', nombre: 'A', inicio: '2026-03-01', fin: '2026-08-31' },
    { id: 't2', nombre: 'B', inicio: '2027-03-01' },
  ];
  const siembra = {
    id: 's1',
    cultivo: 'Tomate',
    origen: 'plantel',
    parcelaId: 'p1',
    temporadaId: 't1',
    fecha: '2026-04-20',
  };
  const huerto = { ...datos, temporadas, siembras: [siembra], cosechas: [], ajustes: {} };
  const [p] = propuestas(huerto, { origen: temporadas[0], destino: temporadas[1], hoy: '2027-03-02', rotar: false });
  expect(p.siembra.origen).toBe('plantel');
});

test('con el servidor sin actualizar se guarda aparte y no se pierde', async () => {
  const nube = {
    api: async (_, __, cuerpo) => {
      if ('origen' in cuerpo) throw new ErrorNube('Campo no permitido: origen', 400);
    },
  };
  const cuerpo = { cultivo: 'Tomate', origen: 'semilla' };
  expect(await mandarCompatible(nube, { metodo: 'PUT', ruta: '/siembras/s1', cuerpo })).toEqual({
    'siembras/s1': { origen: 'semilla' },
  });
});
