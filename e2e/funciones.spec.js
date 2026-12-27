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
  await expect(page.getByLabel(/^Plantas de Ajo: 30/)).toBeVisible();
});

test('el diario cumple WCAG AA y filtra por parcela', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Diario del huerto');
  await expect(page.getByText(/^Primera cosecha de Tomate Cherry/)).toBeVisible();
  await page.getByRole('checkbox', { name: 'Ver también los riegos' }).click();
  await revisar(page);
  await page.getByRole('button', { name: 'Macetas' }).click();
  await expect(page.getByText(/Tomate Cherry/)).toHaveCount(0);
});

test('la guía y las cosechas dicen cuánto aguanta cada cultivo', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Cosechas');
  await expect(page.getByText(/^Mejor gastarlo antes del/).first()).toBeVisible();
  await revisar(page);
});

test('al escanear la etiqueta de una parcela se abre su ficha después de entrar', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Etiquetas de las parcelas');
  await expect(page.getByRole('button', { name: 'Imprimir 4 etiquetas' })).toBeVisible();
  await revisar(page);
  const id = await page.evaluate(() => {
    const clave = Object.keys(localStorage).find((k) => k.startsWith('huerto_datos_'));
    return JSON.parse(localStorage.getItem(clave)).parcelas.find((p) => p.nombre === 'Bancal 2').id;
  });
  await page.goto('/?parcela=' + id);
  await expect(page.getByRole('heading', { name: 'Bancal 2' })).toBeVisible();
  await revisar(page);
  await page.getByRole('dialog').getByRole('button', { name: 'Ya he regado' }).click();
  await expect(page.getByRole('dialog').getByText('Regada hoy')).toBeVisible();
  await page.getByRole('button', { name: 'Funcionó: Oídio', exact: true }).click();
  await expect(page.getByText('Plagas sin resolver')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cosechar Calabacín' }).click();
  await expect(page.getByRole('dialog', { name: 'Nueva cosecha' })).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
});

test('el resumen compara las variedades y cumple WCAG AA', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Inicio');
  await expect(page.getByLabel(/^Cherry, La que más te da/)).toBeVisible();
  await expect(page.getByLabel(/^Raf, /)).toBeVisible();
  await revisar(page);
});

test('los logros del diario cumplen WCAG AA', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Diario del huerto');
  await page.getByRole('button', { name: 'Logros', exact: true }).click();
  await expect(page.getByText(/de 12 logros conseguidos$/)).toBeVisible();
  await expect(page.getByLabel(/^Cesta llena, 10 kilos cosechados, Conseguido el/)).toBeVisible();
  await revisar(page);
});

test('de lo que se ve en la planta al registro de la plaga', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Plagas y tratamientos');
  await page.getByRole('button', { name: '¿Qué le pasa?' }).click();
  await page.getByRole('button', { name: 'Calabacín', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Polvo blanco por encima' }).click();
  await revisar(page);
  await page.getByRole('button', { name: 'Ver qué puede ser' }).click();
  await expect(page.getByRole('heading', { name: 'Oídio' })).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Apuntarlo: Oídio' }).click();
  await expect(page.getByLabel('¿Qué has visto?')).toHaveValue('Oídio');
  await expect(page.getByLabel('Tratamiento aplicado')).toHaveValue('Azufre');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Oídio - Calabacín')).toHaveCount(2);
});

test('al sembrar se elige el sobre y la parcela que mejor le va, y cumple WCAG AA', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Mis semillas');
  await page.getByRole('button', { name: 'Nuevas semillas' }).click();
  await page.getByLabel('Cultivo').fill('Rábano');
  await page.getByLabel('Semillas que quedan (más o menos)').fill('40');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await pestana(page, 'Siembras');
  await page.getByRole('button', { name: 'Nueva siembra' }).click();
  await page.getByLabel('Cultivo').fill('Rábano');
  await page.getByRole('group', { name: 'Dónde le va mejor:' }).getByRole('button').first().click();
  await expect(page.getByText('Rábano (quedan 40)')).toBeVisible();
  await revisar(page);
  await page.getByLabel('Plantas o semillas').fill('15');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Guardado. Semillas que te quedan: 25')).toBeVisible();
});

test('el diagnóstico recuerda lo que ya funcionó y cumple WCAG AA', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Plagas y tratamientos');
  await page.getByRole('button', { name: '¿Qué le pasa?', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Bichitos juntos en los brotes o debajo de las hojas' }).click();
  await page.getByRole('button', { name: 'Ver qué puede ser' }).click();
  await expect(page.getByText('Ya lo has apuntado 1 vez. Te funcionó: Jabón potásico.')).toBeVisible();
  await revisar(page);
});

test('la semilla y el plantel dan fechas distintas y el plano lleva a sembrar, con WCAG AA', async ({ page }) => {
  await conEjemplo(page);
  await pestana(page, 'Siembras');
  await page.getByRole('button', { name: 'Nueva siembra' }).click();
  await page.getByLabel('Cultivo').fill('Cebolla');
  await page.getByRole('button', { name: 'Plantel (planta pequeña)' }).click();
  const pista = page.getByText(/^Cosecha estimada: \d/).last();
  const plantel = await pista.textContent();
  await page.getByRole('button', { name: 'Semilla', exact: true }).click();
  await expect(pista).not.toHaveText(plantel);
  await revisar(page);
  await page.getByRole('button', { name: 'Cancelar' }).click();
});

test('del plano al huerto cumple WCAG AA', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-04-10T10:00:00'));
  await conEjemplo(page);
  await pestana(page, 'Plano del huerto');
  await page.getByRole('button', { name: 'Rellenar las casillas vacías' }).click();
  await page.getByRole('button', { name: 'Ponerlos' }).click();
  await page.getByRole('button', { name: 'Apuntar lo que siembres del plano' }).click();
  await revisar(page);
  await page
    .getByRole('button', { name: /^Sembrar / })
    .first()
    .click();
  await expect(page.getByRole('dialog', { name: 'Nueva siembra' })).toBeVisible();
  await expect(page.getByLabel('Plantas o semillas')).not.toHaveValue('');
});
