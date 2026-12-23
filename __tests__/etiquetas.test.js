import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { direccionWeb, enlaceParcela, esDireccionWeb, parcelaDelEnlace } from '../src/enlaces';
import { htmlEtiquetas } from '../src/etiquetas';
import { descargarPdf } from '../src/pdf';
import { matrizQr, svgQr } from '../src/qr';
import { sumarDias } from '../src/cultivos';
import { fechaLocal } from '../src/util';
import Etiquetas from '../src/pantallas/Etiquetas';
import FichaParcela, { plantasDeParcela } from '../src/pantallas/FichaParcela';
import Mas from '../src/pantallas/Mas';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/pdf', () => ({ ...jest.requireActual('../src/pdf'), descargarPdf: jest.fn(async () => 'web') }));

const BASE = 'https://huerto.example';

beforeEach(() => {
  AsyncStorage.clear();
  descargarPdf.mockClear();
  process.env.EXPO_PUBLIC_WEB_URL = BASE + '/';
});
afterEach(() => delete process.env.EXPO_PUBLIC_WEB_URL);

describe('enlaces', () => {
  test('el enlace va y vuelve', () => {
    const enlace = enlaceParcela('mabc-12_x');
    expect(enlace).toBe(BASE + '/?parcela=mabc-12_x');
    expect(parcelaDelEnlace(new URL(enlace).search)).toBe('mabc-12_x');
  });

  test('no acepta identificadores raros', () => {
    expect(parcelaDelEnlace('?parcela=%3Cscript%3E')).toBeNull();
    expect(parcelaDelEnlace('?parcela=' + 'a'.repeat(41))).toBeNull();
    expect(parcelaDelEnlace('?otra=1')).toBeNull();
    expect(parcelaDelEnlace('')).toBeNull();
  });

  test('sin dirección web no hay enlace', () => {
    process.env.EXPO_PUBLIC_WEB_URL = '';
    expect(direccionWeb()).toBeNull();
    expect(enlaceParcela('a')).toBeNull();
    expect(esDireccionWeb('huerto://app')).toBe(false);
    expect(esDireccionWeb('javascript:alert(1)')).toBe(false);
  });
});

describe('código QR', () => {
  test('es cuadrado y lleva las tres esquinas', () => {
    const m = matrizQr(BASE + '/?parcela=abc');
    const n = m.length;
    expect((n - 17) % 4).toBe(0);
    expect(m.every((f) => f.length === n)).toBe(true);
    [
      [0, 0],
      [0, n - 7],
      [n - 7, 0],
    ].forEach(([f, c]) => {
      expect(m[f].slice(c, c + 7).every(Boolean)).toBe(true);
      expect(m[f + 1].slice(c, c + 7)).toEqual([true, false, false, false, false, false, true]);
    });
  });

  test('el SVG deja margen blanco', () => {
    const n = matrizQr('hola').length;
    expect(svgQr('hola')).toContain('viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '"');
  });

  test('las etiquetas escapan los nombres', () => {
    const html = htmlEtiquetas([{ id: 'a', nombre: '<b>Bancal</b>', ubicacion: 'Patio & sol' }], BASE);
    expect(html).toContain('&lt;b&gt;Bancal&lt;/b&gt;');
    expect(html).toContain('Patio &amp; sol');
    expect(html.match(/<svg/g)).toHaveLength(1);
  });
});

const hoy = fechaLocal();
const datos = {
  temporadas: [{ id: 't1', nombre: 'Ahora', inicio: sumarDias(hoy, -100), fin: sumarDias(hoy, 100) }],
  parcelas: [
    { id: 'p1', nombre: 'Bancal', ubicacion: 'Patio' },
    { id: 'p2', nombre: 'Macetas' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: sumarDias(hoy, -90) },
    { id: 's2', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't1', fecha: sumarDias(hoy, -10) },
    { id: 's3', cultivo: 'Fresa', parcelaId: 'p1', temporadaId: 'vieja', fecha: '2020-01-01' },
    { id: 's4', cultivo: 'Haba', parcelaId: 'p1', temporadaId: 't1', fecha: sumarDias(hoy, 5) },
  ],
};

describe('pantalla de etiquetas', () => {
  test('se imprimen solo las marcadas', async () => {
    await montar(<Etiquetas onCerrar={jest.fn()} />, datos);
    await fireEvent.press(await screen.findByLabelText('Macetas'));
    await fireEvent.press(screen.getByText('Imprimir 1 etiqueta'));
    expect(descargarPdf).toHaveBeenCalledTimes(1);
    const [html, nombre] = descargarPdf.mock.calls[0];
    expect(html).toContain('Bancal');
    expect(html).not.toContain('Macetas');
    expect(nombre).toBe('etiquetas-de-las-parcelas-' + hoy + '.pdf');
    await fireEvent.press(screen.getByLabelText('Bancal'));
    expect(screen.queryByText(/^Imprimir/)).toBeNull();
  });

  test('sin parcelas lleva a crear la primera', async () => {
    const onIr = jest.fn();
    await montar(<Etiquetas onCerrar={jest.fn()} onIr={onIr} />, {});
    await fireEvent.press(await screen.findByText('Crear mi parcela'));
    expect(onIr).toHaveBeenCalledWith('parcelas', true);
  });

  test('en Más solo sale si hay dirección web', async () => {
    await montar(<Mas onIr={jest.fn()} />, datos, { modo: 'completo' });
    expect(await screen.findByLabelText('Etiquetas de las parcelas')).toBeTruthy();
    await screen.unmount();
    process.env.EXPO_PUBLIC_WEB_URL = '';
    await montar(<Mas onIr={jest.fn()} />, datos, { modo: 'completo' });
    await screen.findByLabelText('Diario del huerto');
    expect(screen.queryByLabelText('Etiquetas de las parcelas')).toBeNull();
  });
});

describe('ficha de la parcela escaneada', () => {
  test('salen las plantas de esta temporada que ya están sembradas', () => {
    const lista = plantasDeParcela({ ...datos, cosechas: [] }, 'p1', hoy);
    expect(lista.map((p) => p.siembra.id)).toEqual(['s1', 's2']);
    expect(lista[0].estado.lista).toBe(true);
  });

  test('se riega y se puede deshacer', async () => {
    await montar(<FichaParcela id="p1" onCerrar={jest.fn()} onIr={jest.fn()} />, datos);
    expect(await screen.findByText('Sin riegos')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ya he regado'));
    expect(screen.getByText('Regada hoy')).toBeTruthy();
    expect(screen.queryByText('Ya he regado')).toBeNull();
    expect(leer().riegos).toHaveLength(1);
    await fireEvent.press(screen.getByText('Deshacer'));
    expect(leer().riegos).toHaveLength(0);
    expect(screen.getByText('Ya he regado')).toBeTruthy();
  });

  test('se apunta con el método de la última vez', async () => {
    const riegos = [{ id: 'r0', parcelaId: 'p1', fecha: '2024-05-01', metodo: 'Regadera', regaderas: 2 }];
    await montar(<FichaParcela id="p1" onCerrar={jest.fn()} onIr={jest.fn()} />, { ...datos, riegos });
    await fireEvent.press(await screen.findByText('Ya he regado'));
    expect(leer().riegos.find((r) => r.fecha === hoy).metodo).toBe('Regadera');
  });

  test('lleva a cosechar, sembrar o apuntar una plaga con todo puesto', async () => {
    const onIr = jest.fn();
    const onCerrar = jest.fn();
    await montar(<FichaParcela id="p1" onCerrar={onCerrar} onIr={onIr} />, datos);
    await fireEvent.press(await screen.findByLabelText('Cosechar Tomate'));
    expect(screen.queryByLabelText('Cosechar Ajo')).toBeNull();
    expect(onIr).toHaveBeenLastCalledWith('cosechas', true, { valores: { siembraId: 's1' } });
    await fireEvent.press(screen.getByText('Sembrar aquí'));
    expect(onIr).toHaveBeenLastCalledWith('siembras', true, { valores: { parcelaId: 'p1' } });
    await fireEvent.press(screen.getByText('Apuntar una plaga'));
    expect(onIr).toHaveBeenLastCalledWith('plagas', true, { valores: { parcelaId: 'p1' } });
    expect(onCerrar).toHaveBeenCalledWith(true);
  });

  test('una parcela de otro huerto lo explica y no olvida el código', async () => {
    const onCerrar = jest.fn();
    await montar(<FichaParcela id="ajena" onCerrar={onCerrar} onIr={jest.fn()} />, datos);
    expect(await screen.findByText(/^Esta parcela no está en el huerto/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Volver'));
    expect(onCerrar).toHaveBeenCalledWith(false);
  });
});
