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

test('cuánto siembro cumple WCAG AA y lleva la cantidad al formulario', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, '¿Cuánto siembro?');
  await expect(page.getByText(/m2 - unos .* kg$/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Añadir uno: Personas' }).click();
  await revisar(page);
  await page.getByRole('checkbox', { name: 'Ajo' }).click();
  await expect(page.getByLabel(/^Plantas de Ajo: 42/)).toBeVisible();
});
