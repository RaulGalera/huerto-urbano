const { test, expect } = require('@playwright/test');
const { pestana, preparar, saltarBienvenida } = require('./ayuda');

const parcelas = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('huerto_datos_invitado') || '{}').parcelas || []);

async function anadirParcela(page, nombre) {
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill(nombre);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText(nombre).first()).toBeVisible();
}

test('sin cuenta, dos pestañas abiertas no se pisan los datos', async ({ page, context }) => {
  await preparar(page);
  await page.getByRole('button', { name: /Probar sin cuenta/ }).click();
  await saltarBienvenida(page);
  const otra = await context.newPage();
  await preparar(otra);
  await otra.getByRole('tablist', { name: 'Menú principal' }).waitFor();
  await anadirParcela(page, 'Bancal uno');
  await anadirParcela(otra, 'Bancal dos');
  await expect.poll(async () => (await parcelas(page)).map((p) => p.nombre)).toEqual(['Bancal uno', 'Bancal dos']);
});
