import fs from 'fs';
import path from 'path';

const raiz = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(raiz, 'README.md'), 'utf8');
const arquitectura = readme.slice(readme.indexOf('## Arquitectura'), readme.indexOf('## Modelo de datos'));

function archivos(carpeta) {
  return fs.readdirSync(path.join(raiz, carpeta)).filter((f) => f.endsWith('.js'));
}

test('la arquitectura del README nombra todos los archivos de src y todas las pantallas', () => {
  const palabras = new Set(arquitectura.match(/[\w.]+/g).map((x) => x.replace(/\.$/, '')));
  expect(archivos('src').filter((f) => !palabras.has(f))).toEqual([]);
  expect(archivos('src/pantallas').filter((f) => !palabras.has(f.replace('.js', '')))).toEqual([]);
});

test('el README no nombra archivos ni capturas que ya no existen', () => {
  const enSrc = [...arquitectura.matchAll(/^ {4}([\w./, ]+?\.js)\b/gm)].flatMap((m) => m[1].split(', '));
  const rutas = [...readme.matchAll(/`((?:src|docs|e2e|scripts|backend)\/[\w./-]+\.\w+)`/g)].map((m) => m[1]);
  const enlaces = [...readme.matchAll(/(?:src="|\]\()((?:docs|assets|backend)\/[\w./-]+)/g)].map((m) => m[1]);
  const todos = [...enSrc.map((f) => 'src/' + f), ...rutas, ...enlaces];
  expect(enSrc.length).toBeGreaterThan(40);
  expect(todos.filter((f) => !fs.existsSync(path.join(raiz, f)))).toEqual([]);
});
