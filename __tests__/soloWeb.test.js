import { JSDOM } from 'jsdom';
import { Platform } from 'react-native';
import { alCambiarEnOtra } from '../src/otraPestana';
import { conEspacio, enfocar, estiloFoco, marcado } from '../src/web';
import { direccionWeb, enlaceParcela, olvidarEscaneo, parcelaEscaneada } from '../src/enlaces';
import { descargarPdf } from '../src/pdf';
import { confirmar } from '../src/confirmar';

jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({ Directory: jest.fn(), File: jest.fn(), Paths: {} }));

const PRESTADAS = ['document', 'location', 'history', 'addEventListener', 'removeEventListener'];
const { window: web } = new JSDOM('<body></body>', { url: 'http://huerto.test/', pretendToBeVisual: true });
const antes = PRESTADAS.map((c) => [c, Object.getOwnPropertyDescriptor(globalThis, c)]);

beforeAll(() => {
  PRESTADAS.forEach((c) => {
    const value = typeof web[c] === 'function' ? web[c].bind(web) : web[c];
    Object.defineProperty(globalThis, c, { configurable: true, writable: true, value });
  });
});
afterAll(() => {
  antes.forEach(([c, d]) => (d ? Object.defineProperty(globalThis, c, d) : delete globalThis[c]));
  delete globalThis.confirm;
});

let plataforma;
beforeEach(() => {
  plataforma = jest.replaceProperty(Platform, 'OS', 'web');
  document.body.innerHTML = '';
});
afterEach(() => {
  plataforma.restore();
  jest.useRealTimers();
});

function cambio(key, newValue) {
  web.dispatchEvent(new web.StorageEvent('storage', { key, newValue }));
}

test('solo se entera de los cambios de su clave y se puede dejar de oir', () => {
  const accion = jest.fn();
  const dejar = alCambiarEnOtra('mia', accion);
  cambio('otra', 'x');
  cambio('mia', null);
  cambio('mia', 'nuevo');
  dejar();
  cambio('mia', 'tarde');
  expect(accion.mock.calls).toEqual([['nuevo']]);
});

test('en el movil no escucha otras pestañas', () => {
  plataforma.replaceValue('android');
  const accion = jest.fn();
  alCambiarEnOtra('mia', accion)();
  cambio('mia', 'nuevo');
  expect(accion).not.toHaveBeenCalled();
});

test('el estilo del foco se pone una vez y cambia de color', () => {
  estiloFoco('#111111');
  estiloFoco('#222222');
  const hojas = document.querySelectorAll('#huerto-foco');
  expect(hojas).toHaveLength(1);
  expect(hojas[0].textContent).toContain('#222222');
  expect(hojas[0].textContent).not.toContain('#111111');
});

test('enfocar lleva el foco y no falla si no existe', () => {
  document.body.innerHTML = '<button id="aqui">Hola</button>';
  enfocar('nada');
  enfocar('aqui');
  expect(document.activeElement.id).toBe('aqui');
});

test('la barra espaciadora pulsa los botones sin mover la pagina', () => {
  const accion = jest.fn();
  const frenar = jest.fn();
  const { onKeyDown } = conEspacio(accion);
  onKeyDown({ key: 'a', preventDefault: frenar });
  onKeyDown({ key: ' ', preventDefault: frenar });
  expect(accion).toHaveBeenCalledTimes(1);
  expect(frenar).toHaveBeenCalledTimes(1);
  expect(marcado(1)).toEqual({ 'aria-pressed': true });
});

test('en la cubeta de S3 las etiquetas llevan la direccion https que funciona', () => {
  const location = globalThis.location;
  globalThis.location = new URL('https://cubeta.s3.us-east-1.amazonaws.com/index.html');
  expect(direccionWeb()).toBe('https://cubeta.s3.us-east-1.amazonaws.com/index.html');
  expect(enlaceParcela('p1')).toBe('https://cubeta.s3.us-east-1.amazonaws.com/index.html?parcela=p1');
  globalThis.location = new URL('http://cubeta.s3-website-us-east-1.amazonaws.com/');
  expect(enlaceParcela('p1')).toBe('https://cubeta.s3.us-east-1.amazonaws.com/index.html?parcela=p1');
  globalThis.location = location;
});

test('lee la parcela del codigo escaneado y luego limpia la direccion', () => {
  window.history.replaceState(null, '', '/?parcela=p1');
  expect(direccionWeb()).toBe(window.location.origin);
  expect(parcelaEscaneada()).toBe('p1');
  olvidarEscaneo();
  expect(window.location.search).toBe('');
  expect(parcelaEscaneada()).toBeNull();
});

test('el pdf se imprime en un marco oculto que se quita al acabar', async () => {
  jest.useFakeTimers();
  expect(await descargarPdf('<p>Balance</p>', 'balance.pdf')).toBe('web');
  const marco = document.querySelector('iframe');
  expect(marco.contentWindow.document.body.textContent).toBe('Balance');
  marco.contentWindow.print = jest.fn();
  marco.contentWindow.focus = jest.fn();
  const imprimir = marco.contentWindow.print;
  jest.advanceTimersByTime(200);
  expect(imprimir).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(1000);
  expect(document.querySelector('iframe')).toBeNull();
});

test('confirmar solo hace la accion si se acepta', () => {
  const accion = jest.fn();
  window.confirm = jest.fn(() => false);
  confirmar('¿Seguro?', accion);
  expect(accion).not.toHaveBeenCalled();
  window.confirm.mockReturnValue(true);
  confirmar('¿Seguro?', accion);
  expect(accion).toHaveBeenCalledTimes(1);
});
