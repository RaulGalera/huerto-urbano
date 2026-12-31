import fs from 'fs';
import path from 'path';
import { MAX_HUERTOS, MAX_MIEMBROS } from '../backend/src/compartir';
import { ponerIdioma, t, tError, tieneTraduccion } from '../src/idioma';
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

test('los errores que manda el servidor al compartir y con los sensores estan en ingles', () => {
  const carpeta = path.join(__dirname, '../backend/src');
  const errores = ['compartir', 'iot', 'rutas-iot', 'tuya']
    .flatMap((f) => fs.readFileSync(path.join(carpeta, f + '.js'), 'utf8').match(/Fallo\(\d+, .*\)/g) || [])
    .flatMap((l) => (l.match(/^Fallo\(\d+, '([^']+)'\)/) || []).slice(1))
    .filter((x) => !['Ruta no encontrada', 'id no es un id válido'].includes(x))
    .filter((x) => !x.startsWith('modo tiene') && !x.startsWith('El cuerpo'));
  expect(errores.length).toBeGreaterThan(12);
  expect(errores.filter((x) => !tieneTraduccion(x))).toEqual([]);
  expect(tieneTraduccion('Ya estás en el máximo de ' + MAX_HUERTOS + ' huertos compartidos')).toBe(true);
  expect(tieneTraduccion('Ese huerto ya tiene el máximo de ' + MAX_MIEMBROS + ' personas')).toBe(true);
});

test('un error con detalle traduce su principio y deja el detalle', () => {
  ponerIdioma('en');
  expect(tError('Tuya ha respondido con un error: token invalid')).toBe('Tuya answered with an error: token invalid');
  expect(tError('El código no existe o ha caducado')).toBe('The code does not exist or has expired');
  expect(tError(undefined)).toBeUndefined();
  ponerIdioma('es');
  expect(tError('Tuya ha respondido con un error: token invalid')).toBe(
    'Tuya ha respondido con un error: token invalid',
  );
});
