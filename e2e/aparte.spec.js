const { test, expect } = require('@playwright/test');
const { pestana, preparar, saltarBienvenida } = require('./ayuda');

const GUIA = /\/Guia-[^/]*\.js$/;

async function entrarEnMas(page) {
  await page.getByRole('button', { name: /Probar sin cuenta/ }).click();
  await saltarBienvenida(page);
  await pestana(page, 'Más');
}

test('las pantallas aparte se descargan solas y abren sin conexion', async ({ page, context }) => {
  const guia = page.waitForResponse(GUIA);
  const ultima = page.waitForResponse(/\/Admin-[^/]*\.js$/);
  await preparar(page);
  await guia;
  await ultima;
  await context.setOffline(true);
  await entrarEnMas(page);
  await page.getByRole('button', { name: /^Guía/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de cultivos' })).toBeVisible();
});

test('si una pantalla no se puede descargar lo dice y deja reintentar', async ({ page }) => {
  await page.route(GUIA, (r) => r.abort());
  await preparar(page);
  await entrarEnMas(page);
  await page.getByRole('button', { name: /^Guía/ }).click();
  await expect(page.getByText('No se ha podido abrir')).toBeVisible();
  await page.unroute(GUIA);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByRole('heading', { name: 'Guía de cultivos' })).toBeVisible();
});
