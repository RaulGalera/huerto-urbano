const path = require('path');
const { test, expect } = require('@playwright/test');
const { preparar, entrar, pestana } = require('./ayuda');

const FOTO = path.join(__dirname, 'foto-prueba.jpg');

async function subir(page, boton) {
  const [selector] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: boton }).click(),
  ]);
  await selector.setFiles(FOTO);
}

test.beforeEach(async ({ page }) => {
  await preparar(page);
  await entrar(page, 'admin', 'admin123');
});

test('se pone y se quita la foto de perfil', async ({ page }) => {
  await page.getByLabel('Mi cuenta').first().click();
  await subir(page, 'Poner foto de perfil');
  await expect(page.getByText('Foto de perfil guardada')).toBeVisible();
  await expect(page.getByRole('img', { name: /Foto de perfil de/ })).toBeVisible();
  await page.getByRole('button', { name: 'Quitar foto' }).click();
  await expect(page.getByText('Foto de perfil quitada')).toBeVisible();
  await expect(page.getByRole('img', { name: /Foto de perfil de/ })).toHaveCount(0);
});

test('una parcela guarda sus fotos y siguen al recargar', async ({ page }) => {
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill('Bancal con fotos');
  await subir(page, 'Añadir foto');
  await subir(page, 'Añadir foto');
  await expect(page.getByRole('img', { name: 'Foto 2 de 2' })).toBeVisible();
  await page.getByRole('button', { name: 'Quitar Foto 1 de 2' }).click();
  await expect(page.getByRole('img', { name: 'Foto 1 de 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Bancal con fotos')).toBeVisible();

  await page.reload();
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /^Bancal con fotos/ }).click();
  await expect(page.getByRole('img', { name: 'Foto 1 de 1' })).toBeVisible();
  const fotos = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('huerto_foto_')).length);
  expect(fotos).toBe(1);
});
