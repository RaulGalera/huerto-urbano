const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DESTINO = path.join(RAIZ, 'assets', 'fuentes');
const FUENTES = 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons';
const VARIANTES = ['', '-outline'];
const LATINAS = [
  [0x20, 0x7e],
  [0xa0, 0x17f],
  [0x2010, 0x2026],
  [0x20ac, 0x20ac],
];

function leer(archivo) {
  return fs.readFileSync(path.join(RAIZ, archivo));
}

function archivosJs(carpeta) {
  return fs.readdirSync(carpeta, { withFileTypes: true }).flatMap((x) => {
    const ruta = path.join(carpeta, x.name);
    return x.isDirectory() ? archivosJs(ruta) : x.name.endsWith('.js') ? [ruta] : [];
  });
}

function iconosUsados() {
  const todos = JSON.parse(leer(FUENTES + '/glyphmaps/Ionicons.json'));
  const usados = {};
  [path.join(RAIZ, 'App.js'), ...archivosJs(path.join(RAIZ, 'src'))].forEach((archivo) => {
    for (const [, nombre] of fs.readFileSync(archivo, 'utf8').matchAll(/['"]([a-z][a-z0-9-]*)['"]/g))
      VARIANTES.map((v) => nombre + v).forEach((n) => Object.hasOwn(todos, n) && (usados[n] = todos[n]));
  });
  return Object.fromEntries(Object.entries(usados).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function letrasLatinas() {
  return LATINAS.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i))).join('');
}

async function recortar() {
  const subsetFont = require('subset-font');
  const iconos = iconosUsados();
  const guardar = async (origen, letras, nombre) => {
    const fuente = await subsetFont(leer(origen), letras, { targetFormat: 'truetype' });
    fs.writeFileSync(path.join(DESTINO, nombre), fuente);
  };
  fs.mkdirSync(DESTINO, { recursive: true });
  fs.writeFileSync(path.join(DESTINO, 'iconos.json'), JSON.stringify(iconos, null, 2) + '\n');
  await guardar(FUENTES + '/Fonts/Ionicons.ttf', String.fromCodePoint(...Object.values(iconos)), 'iconos.ttf');
  for (const peso of ['600SemiBold', '700Bold']) {
    const nombre = 'Fraunces_' + peso + '.ttf';
    await guardar('node_modules/@expo-google-fonts/fraunces/' + peso + '/' + nombre, letrasLatinas(), nombre);
  }
}

if (require.main === module) recortar();

module.exports = { iconosUsados };
