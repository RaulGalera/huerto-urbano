import fs from 'fs';
import path from 'path';
import { ponerIdioma, t, tieneTraduccion } from '../src/idioma';
import { numero } from '../src/util';
import { euros } from '../src/calculos';
import { nombreEnFrase, nombreFicha } from '../src/guia';

function archivos(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? archivos(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : [],
    );
}

test('traduce al ingles y vuelve al espanol', () => {
  ponerIdioma('en');
  expect(t('Parcelas')).toBe('Plots');
  expect(t('Texto sin traducir')).toBe('Texto sin traducir');
  ponerIdioma('es');
  expect(t('Parcelas')).toBe('Parcelas');
});

test('ningun archivo que usa t() tiene una variable que se llame t', () => {
  const raiz = path.join(__dirname, '..');
  const lista = [path.join(raiz, 'App.js'), ...archivos(path.join(raiz, 'src'))];
  const malos = lista.filter((f) => {
    const s = fs.readFileSync(f, 'utf8');
    if (!/import \{[^}]*\bt\b[^}]*\} from '[./]+(src\/)?idioma'/.test(s)) return false;
    return /\(\s*t\s*[,)]|\bt\s*=>|\b(const|let|var)\s+t\b|function \w+\(t\b/.test(s);
  });
  expect(malos).toEqual([]);
});

function textosSinTraducir(archivo) {
  const s = fs.readFileSync(archivo, 'utf8');
  const sueltos = [...s.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)',?\s*\)/g)].map((m) => m[1]);
  const conCondicion = [...s.matchAll(/\bt\([^()?']*\?([^()]*)\)/g)].flatMap((m) =>
    [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1]),
  );
  return [...sueltos, ...conCondicion].filter((x) => !tieneTraduccion(x));
}

test('todos los textos de las pantallas estan en ingles', () => {
  const raiz = path.join(__dirname, '..');
  const lista = [path.join(raiz, 'App.js'), ...archivos(path.join(raiz, 'src'))];
  expect(lista.flatMap((f) => textosSinTraducir(f).map((x) => path.basename(f) + ': ' + x))).toEqual([]);
});

test('los numeros usan el separador de cada idioma', () => {
  expect(numero(2.5)).toBe('2,5');
  expect(euros(-3)).toBe('-3,00 EUR');
  ponerIdioma('en');
  expect(numero(2.5)).toBe('2.5');
  expect(euros(12.5)).toBe('12.50 EUR');
  ponerIdioma('es');
});

test('los cultivos salen con mayuscula solo al principio y en el idioma elegido', () => {
  expect(nombreFicha('col de bruselas')).toBe('Col de Bruselas');
  expect(nombreEnFrase('col de bruselas')).toBe('col de Bruselas');
  expect(nombreEnFrase('col de bruselas', 'en')).toBe('Brussels sprout');
  ponerIdioma('en');
  expect(nombreFicha('tomate')).toBe('Tomato');
  ponerIdioma('es');
});
