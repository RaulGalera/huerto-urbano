const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('@playwright/test');
const { soloVisible } = require('../instalables/visible');

const DESTINO = path.join(__dirname, '..', 'docs', 'capturas');
const WEB = 'http://localhost:4173/';
const MOVIL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 };
const PC = { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 };
const AHORA = new Date('2026-05-10T11:00:00');

const prevision = {
  current: { time: '2026-05-10T11:00', temperature_2m: 21.4, weather_code: 2 },
  daily: {
    time: ['2026-05-09', '2026-05-10', '2026-05-11', '2026-05-12'],
    weather_code: [1, 2, 3, 61],
    temperature_2m_max: [22, 23, 24, 19],
    temperature_2m_min: [10, 11, 12, 9],
    precipitation_sum: [0, 0, 0, 7],
    precipitation_probability_max: [0, 10, 20, 90],
  },
};

async function abrir(navegador, opciones) {
  const contexto = await navegador.newContext({ ...opciones, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
  const page = await contexto.newPage();
  await page.clock.install({ time: AHORA });
  await page.route('**/api.open-meteo.com/**', (r) => r.fulfill({ json: prevision }));
  await page.route('**/*-api.open-meteo.com/**', (r) => r.fulfill({ json: { results: [] } }));
  page.on('dialog', (d) => d.accept());
  page.setDefaultTimeout(8000);
  await page.goto(WEB);
  soloVisible(page);
  await page.getByRole('button', { name: 'Entrar' }).waitFor();

  const boton = (name) => page.getByRole('button', { name });
  const pestana = (name) => page.getByRole('tab', { name, exact: true }).click();
  const contenido = page.getByRole('main');
  const foto = async (nombre) => {
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(DESTINO, nombre + '.png') });
  };
  const arriba = async (texto) => {
    const donde = page.getByText(texto, { exact: true }).last();
    await donde.evaluate((x) => x.scrollIntoView({ block: 'start' }));
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, -70);
  };
  const cuenta = async () => {
    await pestana('Inicio');
    await page.getByLabel('Mi cuenta').first().click();
  };
  const volver = () => boton('Volver').last().click();
  const deMas = async (name) => {
    await pestana('Más');
    await contenido.getByRole('button', { name }).click();
  };

  async function entrar() {
    await page.getByLabel('Usuario').fill('admin');
    await page.getByLabel('Contraseña', { exact: true }).fill('admin123');
    await boton('Entrar').click();
    await boton('Saltar').click();
    await cuenta();
    await boton('Cargar datos de ejemplo').click();
    await page.getByText('Datos de ejemplo cargados').waitFor();
  }

  return { page, boton, pestana, contenido, foto, arriba, cuenta, volver, deMas, entrar, contexto };
}

async function movil(navegador) {
  const { page, boton, pestana, foto, arriba, cuenta, volver, deMas, entrar, contexto } = await abrir(navegador, MOVIL);
  await foto('entrada');
  await entrar();
  await arriba('Precios de mercado (EUR/kg)');
  await foto('precios');
  await arriba('Apariencia');
  await foto('texto');
  await boton('Oscuro').click();
  await volver();
  await foto('oscuro');
  await cuenta();
  await boton('Claro').click();
  await volver();
  await foto('inicio');
  await pestana('Más');
  await foto('mas');
  await deMas(/ODS/);
  await foto('ods');
  await volver();
  await deMas(/^Plano/);
  await foto('plano');
  await volver();
  await pestana('Riegos');
  await foto('riegos');
  await pestana('Siembras');
  await foto('siembras');
  await boton(/^Filtros/).click();
  await foto('filtros');
  await page.getByText(/^Ver \d+ resultados/).click();
  await boton('Nueva siembra').click();
  await foto('consejos');
  await volver();

  await cuenta();
  await boton('Completo').click();
  await volver();
  await deMas(/^Calendario/);
  await foto('calendario');
  await boton('¿Cuánto siembro?').click();
  await foto('cantidades');
  await volver();
  await deMas(/^Diario/);
  await foto('diario');
  await volver();
  await deMas(/^Etiquetas/);
  await foto('etiquetas');
  await volver();
  await pestana('Inicio');
  await arriba('Gráficas');
  await foto('graficas');
  await boton('Agua por parcela').click();
  await foto('agua');
  await arriba('Beneficio de la temporada');
  await foto('frente-anterior');
  await arriba('Tus variedades, frente a frente');
  await foto('variedades');
  await deMas(/^Plagas/);
  await boton('¿Qué le pasa?').click();
  await page.getByRole('button', { name: 'Calabacín', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Polvo blanco por encima' }).click();
  await boton('Ver qué puede ser').click();
  await foto('diagnostico');
  await contexto.close();
}

async function ordenador(navegador) {
  const { page, boton, pestana, foto, entrar, contexto } = await abrir(navegador, PC);
  await foto('escritorio-entrada');
  await entrar();
  await boton('Completo').click();
  await page.waitForTimeout(500);
  await pestana('Inicio');
  await foto('escritorio');
  await pestana('Parcelas');
  await foto('escritorio-parcelas');
  await contexto.close();
}

async function principal() {
  const servidor = spawn(process.execPath, [path.join(__dirname, '..', 'e2e', 'servidor.js')], { stdio: 'ignore' });
  let navegador;
  try {
    navegador = await chromium.launch({ executablePath: process.env.CHROMIUM });
    await new Promise((listo) => setTimeout(listo, 800));
    await movil(navegador);
    await ordenador(navegador);
  } finally {
    if (navegador) await navegador.close();
    servidor.kill();
  }
}

principal().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
