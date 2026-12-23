const { test, expect } = require('@playwright/test');
const { preparar, entrar, pestana } = require('./ayuda');

test('la web funciona con la politica de seguridad y no deja ejecutar codigo de fuera', async ({ page }) => {
  const avisos = [];
  page.on('console', (m) => /Content Security Policy/.test(m.text()) && avisos.push(m.text()));
  await preparar(page);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').first().click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await pestana(page, 'Siembras');
  await expect(page.getByRole('heading', { name: 'Siembras' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px ionicons'))).toBe(true);
  expect(avisos).toEqual([]);

  const colado = await page.evaluate(async () => {
    const s = document.createElement('script');
    s.textContent = 'window.colado = true';
    document.body.appendChild(s);
    const salida = await fetch('https://example.com/robar').then(
      () => 'sale',
      () => 'cortado',
    );
    return [window.colado, salida];
  });
  expect(colado).toEqual([undefined, 'cortado']);
  expect(avisos.length).toBeGreaterThanOrEqual(2);
});
