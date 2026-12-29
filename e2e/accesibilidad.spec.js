const { test, expect } = require('@playwright/test');
const { preparar, entrar, pestana, revisar } = require('./ayuda');

async function foco(page) {
  return page.evaluate(() => {
    const e = document.activeElement;
    return (e.getAttribute('aria-label') || e.innerText || '').trim();
  });
}

test.beforeEach(async ({ page }) => {
  await preparar(page);
});

test('la pantalla de entrada cumple WCAG AA y tiene el idioma puesto', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await revisar(page);
});

test('se entra y se crea una parcela solo con el teclado', async ({ page }) => {
  await page.getByLabel('Usuario').focus();
  await page.keyboard.type('admin');
  await page.keyboard.press('Tab');
  await page.keyboard.type('admin123');
  await page.keyboard.press('Enter');
  const saltar = page.getByRole('button', { name: 'Saltar' });
  await saltar.waitFor({ timeout: 10000 }).catch(() => {});
  if (await saltar.isVisible()) {
    await saltar.focus();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Mi huerto')).toBeVisible();

  await page.keyboard.press('Tab');
  expect(await foco(page)).toBe('Saltar al contenido');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  expect(await foco(page)).toBe('ADMIN, Mi cuenta');

  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByLabel('Nombre').focus();
  await page.keyboard.type('Bancal con teclado');
  await page.getByRole('button', { name: 'Guardar' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Bancal con teclado')).toBeVisible();
});

test('el registro con avisos cumple WCAG AA y lleva al primer fallo', async ({ page }) => {
  await page.getByRole('button', { name: 'No tengo cuenta, quiero registrarme' }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  await expect(page.getByLabel('Nombre')).toHaveAttribute('aria-invalid', 'true');
  await revisar(page);
  await page.getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(page.getByLabel('Repetir contraseña')).not.toHaveAttribute('type', 'password');
});

test('las casillas se marcan con la barra espaciadora', async ({ page }) => {
  await page.getByRole('button', { name: 'No tengo cuenta, quiero registrarme' }).click();
  const casilla = page.getByRole('checkbox', { name: 'Tengo 14 años o más' });
  await casilla.focus();
  await page.keyboard.press('Space');
  await expect(casilla).toHaveAttribute('aria-checked', 'true');
  await revisar(page);
});

test('las pantallas principales cumplen WCAG AA', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await revisar(page);
  for (const nombre of ['Riegos', 'Siembras', 'Cosechas', 'Parcelas']) {
    await pestana(page, nombre);
    await revisar(page);
  }
  await pestana(page, 'Inicio');
  await page.getByLabel('Mi cuenta').first().click();
  await revisar(page);
});

test('al entrar en una opción de Más el teclado sigue dentro de la pantalla', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByRole('tab', { name: 'Más' }).click();
  await page.getByRole('button', { name: 'Plagas y tratamientos' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Plagas y tratamientos' })).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Volver a Más' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('Escape cierra un formulario abierto', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await expect(page.getByRole('dialog', { name: /parcela/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('el inicio y los ODS cumplen WCAG AA en claro y oscuro', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await pestana(page, 'Huerto Urbano y los ODS');
  await expect(page.getByRole('heading', { name: 'Huerto Urbano y los ODS' })).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await pestana(page, 'Inicio');
  await page.getByLabel('Mi cuenta').first().click();
  await page.getByRole('button', { name: 'Oscuro' }).first().click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await revisar(page);
  await pestana(page, 'Huerto Urbano y los ODS');
  await revisar(page);
});

test('con reducir movimiento no hay animaciones al regar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('button', { name: 'Ya he regado Bancal 2' }).click();
  await expect(page.getByText('¡Apuntado! Has regado Bancal 2.')).toBeVisible();
  await expect(page.getByTestId('festejo-riego')).toHaveCount(0);
});

test('al regar caen gotas y se quitan solas', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('button', { name: 'Ya he regado Bancal 2' }).click();
  await expect(page.getByTestId('festejo-riego')).toHaveCount(1);
  await expect(page.getByTestId('festejo-riego')).toHaveCount(0);
});

test('el inicio, las siembras, el plano y el resumen con datos cumplen WCAG AA', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await revisar(page);
  await pestana(page, 'Siembras');
  await revisar(page);
  await pestana(page, 'Estadísticas y dinero');
  await revisar(page);
  await pestana(page, 'Plano del huerto');
  await page
    .getByRole('button', { name: /^tomate/i })
    .last()
    .click();
  await expect(page.getByRole('button', { name: /Fila 1, columna 1\. tomate/ })).toBeVisible();
  await revisar(page);
});

test('repetir siembras, la guia y el clima del huerto cumplen WCAG AA', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Frío' }).click();
  await expect(page.getByText(/Ahora: clima frío/)).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('button', { name: 'Guía de cultivos' }).click();
  await expect(page.getByText(/Fechas para clima frío/)).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await pestana(page, 'Siembras');
  await page.getByRole('button', { name: 'Repetir siembras de otra temporada' }).click();
  await page.getByRole('checkbox', { name: /^Cebolla/ }).waitFor();
  await revisar(page);
});

test('rellenar el plano cumple WCAG AA y se puede deshacer', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await pestana(page, 'Plano del huerto');
  const rellenar = page.getByRole('button', { name: 'Rellenar las casillas vacías' });
  await rellenar.click();
  await revisar(page);
  await page.getByRole('button', { name: 'Ponerlos' }).click();
  await expect(page.getByText(/^Plano relleno/)).toBeVisible();
  await expect(page.getByText('Todo bien: no hay plantas juntas que se lleven mal.')).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(rellenar).toBeVisible();
});
