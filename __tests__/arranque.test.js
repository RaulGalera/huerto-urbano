import { pasarASegura, puedeArrancar } from '../src/arranque';

const VIEJA = 'http://cubeta.s3-website-us-east-1.amazonaws.com';
const NUEVA = 'https://cubeta.s3.us-east-1.amazonaws.com/index.html';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function ventanaEn(direccion, guardado = {}) {
  const datos = new Map(Object.entries(guardado));
  const { protocol, hostname, search } = new URL(direccion);
  const v = {
    location: { protocol, hostname, search, replace: jest.fn() },
    localStorage: {
      get length() {
        return datos.size;
      },
      key: (i) => [...datos.keys()][i],
      getItem: (c) => (datos.has(c) ? datos.get(c) : null),
      removeItem: (c) => datos.delete(c),
    },
    document: { getElementById: () => v.hueco },
    hueco: { textContent: '' },
    datos,
  };
  v.self = v;
  v.top = v;
  return v;
}

test('la direccion http antigua lleva a la https y conserva la parcela de la etiqueta', () => {
  const v = ventanaEn(VIEJA + '/?parcela=p1', { huerto_nube_sesion: '{"token":"t"}', huerto_pendientes_u1: '[]' });
  expect(puedeArrancar(v, true)).toBe(false);
  expect(v.location.replace).toHaveBeenCalledWith(NUEVA + '?parcela=p1');
  expect(v.datos.has('huerto_nube_sesion')).toBe(false);
});

test('tambien con las regiones que llevan un punto', () => {
  const v = ventanaEn('http://cubeta.s3-website.eu-south-2.amazonaws.com/');
  expect(pasarASegura(v)).toBe(true);
  expect(v.location.replace).toHaveBeenCalledWith('https://cubeta.s3.eu-south-2.amazonaws.com/index.html');
});

test.each([
  ['cambios sin enviar', { huerto_pendientes_u1: '[{"ruta":"/riegos/r1"}]' }],
  ['cambios rechazados', { huerto_rechazados_u1_h_u2: '[{"ruta":"/riegos/r1"}]' }],
  ['campos sin subir', { huerto_sin_subir_u1: '{"siembras/s1":{}}' }],
  ['un huerto sin cuenta', { huerto_datos_invitado: '{"parcelas":[{"id":"p1"}]}' }],
  ['un huerto sin cuenta que no se puede leer', { huerto_datos_invitado: '{"parcelas":[' }],
])('si quedan %s se queda en la antigua para no perderlos', (_, guardado) => {
  const v = ventanaEn(VIEJA, { ...guardado, huerto_nube_sesion: 'x' });
  expect(puedeArrancar(v, true)).toBe(true);
  expect(v.location.replace).not.toHaveBeenCalled();
  expect(v.datos.has('huerto_nube_sesion')).toBe(true);
});

test('un huerto sin cuenta vacio no impide pasar a la https', () => {
  const v = ventanaEn(VIEJA, { huerto_datos_invitado: '{"parcelas":[]}' });
  expect(puedeArrancar(v, true)).toBe(false);
  expect(v.location.replace).toHaveBeenCalledWith(NUEVA);
});

test('en las demas direcciones y en el movil arranca normal', () => {
  [NUEVA, 'http://localhost:4173/', 'app://huerto/', 'https://d1.cloudfront.net/'].forEach((d) => {
    const v = ventanaEn(d);
    expect(puedeArrancar(v, true)).toBe(true);
    expect(v.location.replace).not.toHaveBeenCalled();
  });
  expect(puedeArrancar(undefined, true)).toBe(true);
  expect(puedeArrancar(ventanaEn(VIEJA), false)).toBe(true);
});

test('no arranca metida dentro de otra pagina', () => {
  const v = ventanaEn(NUEVA);
  v.top = {};
  expect(puedeArrancar(v, true)).toBe(false);
  expect(v.hueco.textContent).toMatch(/otra página/);
});
