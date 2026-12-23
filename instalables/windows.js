const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('@playwright/test');
const { crearHuerto, comprobarHuerto, probarServidor } = require('./huerto');
const { anotar } = require('./resumen');

const [anterior, nueva, salida = 'capturas'] = process.argv.slice(2);
const PUERTO = 9333;
const instalada = path.join(process.env.LOCALAPPDATA || '', 'Programs');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function instalar(archivo) {
  const inicio = Date.now();
  execFileSync(path.resolve(archivo), ['/S', '/currentuser'], { stdio: 'inherit', timeout: 180000 });
  return Date.now() - inicio;
}

function buscar() {
  for (const carpeta of fs.readdirSync(instalada)) {
    const exe = path.join(instalada, carpeta, 'Huerto Urbano.exe');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('El instalador no ha dejado Huerto Urbano.exe en ' + instalada);
}

function peso(carpeta) {
  return fs
    .readdirSync(carpeta, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .reduce((total, f) => total + fs.statSync(path.join(f.parentPath, f.name)).size, 0);
}

async function conectar() {
  const limite = Date.now() + 60000;
  for (;;) {
    try {
      const navegador = await chromium.connectOverCDP('http://127.0.0.1:' + PUERTO);
      const page = navegador.contexts()[0].pages()[0];
      if (page) return { navegador, page };
      await navegador.close();
    } catch (e) {
      if (Date.now() > limite) throw e;
    }
    await espera(100);
  }
}

async function abrir(exe, version) {
  const inicio = Date.now();
  const proceso = spawn(exe, ['--remote-debugging-port=' + PUERTO], { stdio: 'ignore' });
  const cerrado = new Promise((r) => proceso.once('exit', r));
  const { page } = await conectar();
  const fallos = [];
  page.on('pageerror', (e) => fallos.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) fallos.push(m.text());
  });
  await page
    .getByRole('button', { name: /^(Probar sin cuenta|Mi cuenta)$/ })
    .first()
    .waitFor({ timeout: 60000 });
  const arranque = Date.now() - inicio;
  const agente = await page.evaluate(() => navigator.userAgent);
  if (!agente.includes('/' + version + ' ')) throw new Error('Se esperaba la ' + version + ' y ha abierto ' + agente);
  return {
    page,
    arranque,
    async cerrar() {
      await page.close();
      const codigo = await Promise.race([cerrado, espera(20000).then(() => 'sigue abierta')]);
      if (codigo !== 0) throw new Error('Al cerrar la ventana la app termina con: ' + codigo);
      if (fallos.length) throw new Error(fallos.join('\n'));
    },
  };
}

function borrarDatos() {
  const carpetas = ['huerto-urbano-escritorio', 'Huerto Urbano']
    .map((nombre) => path.join(process.env.APPDATA, nombre))
    .filter((carpeta) => fs.existsSync(carpeta));
  if (!carpetas.length) throw new Error('No se encuentran los datos de la app en ' + process.env.APPDATA);
  carpetas.forEach((carpeta) => fs.rmSync(carpeta, { recursive: true, maxRetries: 10, retryDelay: 500 }));
}

async function probar(pagina, nombre, pasos) {
  const foto = (parte) => pagina.screenshot({ path: path.join(salida, nombre + '-' + parte + '.png') });
  try {
    await pasos(foto);
  } catch (e) {
    await foto('fallo').catch(() => {});
    throw e;
  }
}

const versionDe = (archivo) => path.basename(archivo).match(/v(\d+\.\d+\.\d+)/)[1];

async function crearYVolver(exe, version, nombre) {
  let app = await abrir(exe, version);
  const primera = app.arranque;
  await probar(app.page, nombre + '-nuevo', async (foto) => {
    await crearHuerto(app.page);
    await foto('creado');
  });
  await app.cerrar();
  app = await abrir(exe, version);
  await probar(app.page, nombre + '-vuelve', (foto) => comprobarHuerto(app.page, foto));
  await app.cerrar();
  return { primera, segunda: app.arranque };
}

async function main() {
  fs.mkdirSync(salida, { recursive: true });
  const [vieja, actual] = [anterior, nueva].map(versionDe);

  instalar(anterior);
  await crearYVolver(buscar(), vieja, 'windows-' + vieja);
  const instalacion = instalar(nueva);
  const exe = buscar();
  let app = await abrir(exe, actual);
  await probar(app.page, 'windows-actualizada', (foto) => comprobarHuerto(app.page, foto));
  await app.cerrar();

  borrarDatos();
  const tiempos = await crearYVolver(exe, actual, 'windows-' + actual);

  app = await abrir(exe, actual);
  let respuesta;
  await probar(app.page, 'windows-servidor', async (foto) => {
    respuesta = await probarServidor(app.page);
    await foto('respuesta');
  });
  await app.cerrar();

  anotar('Windows ' + actual, [
    ['Actualizar desde la ' + vieja, 'Conserva los datos'],
    ['Instalador', fs.statSync(nueva).size],
    ['Instalada', peso(path.dirname(exe))],
    ['Instalar', instalacion + ' ms'],
    ['Primer arranque', tiempos.primera + ' ms'],
    ['Segundo arranque', tiempos.segunda + ' ms'],
    ['Respuesta del servidor a una cuenta falsa', respuesta],
  ]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
