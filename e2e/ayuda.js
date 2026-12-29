const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { soloVisible } = require('../instalables/visible');

const REGLAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function revisar(page) {
  const r = await new AxeBuilder({ page }).withTags(REGLAS).analyze();
  expect(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(', '))).toEqual([]);
}

async function preparar(page) {
  soloVisible(page);
  await page.route('**/api.open-meteo.com/**', (r) => r.fulfill({ json: {} }));
  await page.route('**/geocoding-api.open-meteo.com/**', (r) => r.fulfill({ json: { results: [] } }));
  await page.route('**/archive-api.open-meteo.com/**', (r) => r.fulfill({ json: {} }));
  await page.goto('/');
}

async function saltarBienvenida(page) {
  const saltar = page.getByRole('button', { name: 'Saltar' });
  await saltar.waitFor({ timeout: 10000 }).catch(() => {});
  if (await saltar.isVisible()) await saltar.click();
}

async function entrar(page, usuario, contrasena) {
  await page.getByLabel('Usuario').fill(usuario);
  await page.getByLabel('Contraseña', { exact: true }).fill(contrasena);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await saltarBienvenida(page);
  await expect(page.getByText('Mi huerto')).toBeVisible();
}

async function registrar(page, nombre, usuario, contrasena) {
  await page.getByRole('button', { name: 'No tengo cuenta, quiero registrarme' }).click();
  await page.getByLabel('Nombre').fill(nombre);
  await page.getByLabel('Usuario').fill(usuario);
  await page.getByLabel('Contraseña', { exact: true }).fill(contrasena);
  await page.getByLabel('Repetir contraseña').fill(contrasena);
  await page.getByRole('checkbox', { name: 'Tengo 14 años o más' }).click();
  await page.getByRole('checkbox', { name: /He leído y acepto/ }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await saltarBienvenida(page);
  await expect(page.getByText('Mi huerto')).toBeVisible();
}

async function pestana(page, nombre) {
  await page.getByRole('tablist', { name: 'Menú principal' }).waitFor();
  const tab = page.getByRole('tab', { name: nombre });
  if (await tab.count()) {
    await tab.click();
    return;
  }
  await page.getByRole('tab', { name: 'Más' }).click();
  await page.getByRole('button', { name: nombre }).click();
}

async function modoCompleto(page) {
  await page.getByRole('tab', { name: 'Más' }).click();
  await page.getByRole('button', { name: /^Mi cuenta/ }).click();
  await page.getByRole('button', { name: 'Completo', exact: true }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await expect(page.getByRole('tab', { name: 'Parcelas' })).toBeVisible();
}

module.exports = { modoCompleto, preparar, entrar, registrar, pestana, revisar, saltarBienvenida };
