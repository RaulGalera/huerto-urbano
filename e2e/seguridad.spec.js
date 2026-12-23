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

test('la direccion http antigua de la cubeta pasa a la https y la app no se abre dentro de otra pagina', async ({
  page,
}) => {
  const servir = async (ruta) => {
    const { pathname } = new URL(ruta.request().url());
    ruta.fulfill({ response: await ruta.fetch({ url: 'http://localhost:4173' + pathname }) });
  };
  await page.route('http://cubeta.s3-website-us-east-1.amazonaws.com/**', servir);
  await page.route('https://cubeta.s3.us-east-1.amazonaws.com/**', servir);
  await page.goto('http://cubeta.s3-website-us-east-1.amazonaws.com/?parcela=p1');
  await page.waitForURL('https://cubeta.s3.us-east-1.amazonaws.com/index.html?parcela=p1');
  await expect(page.getByLabel('Usuario')).toBeVisible();

  await page.route('https://otra.example/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<iframe src="https://cubeta.s3.us-east-1.amazonaws.com/index.html" width="400" height="400"></iframe>',
    }),
  );
  await page.goto('https://otra.example/');
  const marco = page.frameLocator('iframe');
  await expect(marco.getByText('no se puede abrir dentro de otra página')).toBeVisible();
  await expect(marco.getByLabel('Usuario')).toHaveCount(0);
});
