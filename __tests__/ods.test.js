import { fireEvent, screen } from '@testing-library/react-native';
import { impacto, ODS } from '../src/ods';
import { faltaAceptar, VERSION_LEGAL } from '../src/legal';
import Ods from '../src/pantallas/Ods';
import Condiciones from '../src/pantallas/Condiciones';
import { montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const vacio = { temporadas: [], parcelas: [], siembras: [], riegos: [], cosechas: [] };
const datos = {
  ...vacio,
  parcelas: [{ id: 'p1', nombre: 'Bancal', metros: 6 }],
  riegos: [
    { id: 'r1', parcelaId: 'p1', fecha: '2026-12-01', litros: 30 },
    { id: 'r2', parcelaId: 'p1', fecha: '2026-12-02', litros: 10 },
  ],
  cosechas: [
    { id: 'c1', siembraId: 's1', kilos: 3, destino: 'consumo' },
    { id: 'c2', siembraId: 's1', kilos: 1, destino: 'venta' },
  ],
};

test('impacto suma kilos propios, metros y agua por kilo', () => {
  expect(impacto(datos)).toEqual({ kilos: 4, propios: 3, metros: 6, litros: 40, litrosPorKilo: 10 });
  expect(impacto(vacio).litrosPorKilo).toBe(null);
});

test('cada ODS tiene numero, meta y texto', () => {
  expect(ODS.map((o) => o.numero)).toEqual([2, 6, 11, 12, 13, 10]);
  ODS.forEach((o) => expect(o.meta && o.texto && o.titulo).toBeTruthy());
});

test('faltaAceptar pide aceptar a Google sin textos y a quien tiene una version vieja', () => {
  expect(faltaAceptar(null)).toBe(false);
  expect(faltaAceptar({ usuario: 'admin' })).toBe(false);
  expect(faltaAceptar({ proveedor: 'google' })).toBe(true);
  expect(faltaAceptar({ legal: { version: '2026-11-25' } })).toBe(true);
  expect(faltaAceptar({ legal: { version: VERSION_LEGAL } })).toBe(false);
});

test('la pantalla de ODS enseña lo que aporta el huerto', async () => {
  await montar(<Ods onCerrar={() => {}} />, datos);
  expect(await screen.findByText('Huerto Urbano y los ODS')).toBeTruthy();
  expect(screen.getByText('3 kg')).toBeTruthy();
  expect(screen.getByText('10 L')).toBeTruthy();
  expect(screen.getByText('ODS 6: Agua limpia y saneamiento')).toBeTruthy();
});

test('sin cosechas no sale el agua por kilo', async () => {
  await montar(<Ods onCerrar={() => {}} />, vacio);
  expect(await screen.findByText(/de zona verde cultivada/)).toBeTruthy();
  expect(screen.queryByText(/de agua por kilo cosechado/)).toBeNull();
});

test('quien tiene textos viejos los vuelve a aceptar', async () => {
  await montar(<Condiciones />, vacio, { legal: { version: '2026-11-25' } });
  expect(await screen.findByText(/Hemos actualizado la política/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Tengo 14 años o más' }));
  await fireEvent.press(screen.getByText('Aceptar y entrar'));
  expect(await screen.findByText('Tienes que aceptar la política de privacidad y las condiciones de uso')).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: /He leído y acepto/ }));
  await fireEvent.press(screen.getByText('Aceptar y entrar'));
  expect(screen.queryByText('Tienes que aceptar la política de privacidad y las condiciones de uso')).toBeNull();
});
