const { test, expect } = require('@playwright/test');
const { preparar, entrar, pestana, revisar } = require('./ayuda');

async function conEjemplo(page) {
  await preparar(page);
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('tab', { name: 'Más' }).click();
  await page.getByRole('button', { name: /Cambiar a modo completo/ }).click();
}

test('el calendario del año cumple WCAG AA y lleva a sembrar', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Calendario del año');
  await expect(page.getByText('¿Qué meses tendrás cosecha?')).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Todos los cultivos' }).click();
  await page.getByRole('button', { name: 'Ver solo diciembre' }).click();
  await expect(page.getByText(/cultivos en diciembre/)).toBeVisible();
  await page.getByRole('button', { name: 'Ver solo diciembre' }).click();
  await page.getByRole('button', { name: 'Rábano', exact: true }).click();
  await expect(page.getByText(/^Se siembra en enero/)).toBeVisible();
  await revisar(page);
});
