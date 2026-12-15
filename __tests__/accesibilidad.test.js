import fs from 'fs';
import path from 'path';
import { estiloChip, estilos, nivel, paletas, ponerTema, tam } from '../src/estilos';

function luz(hex) {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contraste(a, b) {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

test('el texto se ve bien sobre el fondo en los dos temas (WCAG AA)', () => {
  Object.values(paletas).forEach((p) => {
    [
      [p.texto, p.fondo],
      [p.gris, p.fondo],
      [p.gris, p.superficie],
      [p.verde, p.superficie],
      [p.blanco, p.verde],
      [p.rojo, p.superficie],
      [p.naranja, p.superficie],
      [p.naranja, p.fondo],
      [p.verde, p.verdeClaro],
      [p.texto, p.verdeClaro],
      [p.rojo, p.rojoClaro],
      [p.blanco, p.rojo],
      [p.blanco, p.naranja],
    ].forEach(([a, b]) => expect(contraste(a, b)).toBeGreaterThanOrEqual(4.5));
  });
});

test('los bordes de campos y botones se distinguen del fondo (3:1)', () => {
  Object.values(paletas).forEach((p) => {
    [p.superficie, p.fondo].forEach((f) => expect(contraste(p.bordeCampo, f)).toBeGreaterThanOrEqual(3));
  });
});

test('botones y chips crecen con la letra grande del movil', () => {
  [estilos.boton, estilos.botonSecundario, estilos.input, estiloChip(false).caja, estiloChip(true).caja].forEach(
    (e) => {
      expect(e.height).toBeUndefined();
      expect(e.minHeight).toBeGreaterThanOrEqual(32);
    },
  );
});

test('cada estado lleva su icono y no solo su color', () => {
  const iconos = ['bien', 'aviso', 'mal'].map((n) => nivel(n).icono);
  expect(new Set(iconos).size).toBe(3);
  iconos.forEach((i) => expect(i).toBeTruthy());
});

test('el tamano del texto se puede agrandar', () => {
  ponerTema('claro', 'grande');
  expect(tam(10)).toBe(12);
  expect(estilos.titulo.fontSize).toBe(34);
  ponerTema('claro', 'normal');
  expect(tam(10)).toBe(10);
  expect(estilos.titulo.fontSize).toBe(28);
});

function archivos(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? archivos(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : [],
    );
}

test('todos los botones dicen al lector de pantalla que son botones', () => {
  const raiz = path.join(__dirname, '..');
  const sinRol = [];
  [path.join(raiz, 'App.js'), ...archivos(path.join(raiz, 'src'))].forEach((f) => {
    const s = fs.readFileSync(f, 'utf8');
    let i = s.indexOf('<Pressable');
    while (i >= 0) {
      let k = i;
      let nivel = 0;
      while (k < s.length && !(s[k] === '>' && nivel === 0)) {
        if (s[k] === '{') nivel++;
        if (s[k] === '}') nivel--;
        k++;
      }
      const etiqueta = s.slice(i, k);
      if (!etiqueta.includes('accessibilityRole') && !etiqueta.includes('aria-hidden')) sinRol.push(path.basename(f));
      i = s.indexOf('<Pressable', k);
    }
  });
  expect(sinRol).toEqual([]);
});

test('los botones que solo tienen icono llevan nombre para el lector de pantalla', () => {
  const raiz = path.join(__dirname, '..');
  const sinNombre = [];
  [path.join(raiz, 'App.js'), ...archivos(path.join(raiz, 'src'))].forEach((f) => {
    const s = fs.readFileSync(f, 'utf8');
    let i = s.indexOf('<Pressable');
    while (i >= 0) {
      let k = i;
      let nivel = 0;
      while (k < s.length && !(s[k] === '>' && nivel === 0)) {
        if (s[k] === '{') nivel++;
        if (s[k] === '}') nivel--;
        k++;
      }
      const cuerpo = s.slice(k, s.indexOf('</Pressable>', k));
      if (!s.slice(i, k).includes('accessibilityLabel') && !cuerpo.includes('<Text')) sinNombre.push(path.basename(f));
      i = s.indexOf('<Pressable', k);
    }
  });
  expect(sinNombre.filter((f) => f !== 'SelectorFecha.js')).toEqual([]);
});

test('la app web marca el idioma y oculta los iconos al lector de pantalla', () => {
  const { ponerIdioma } = require('../src/idioma');
  global.document = { documentElement: {} };
  ponerIdioma('en');
  expect(global.document.documentElement.lang).toBe('en');
  ponerIdioma('es');
  expect(global.document.documentElement.lang).toBe('es');
  delete global.document;
  const icono = fs.readFileSync(path.join(__dirname, '..', 'src', 'componentes', 'Icono.js'), 'utf8');
  expect(icono).toContain("'aria-hidden': true");
});
