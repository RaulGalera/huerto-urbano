const { test, expect } = require('@playwright/test');
const { preparar, entrar, registrar, pestana, revisar, saltarBienvenida } = require('./ayuda');

test.beforeEach(async ({ page }) => {
  await preparar(page);
});

test('el admin entra y ve el inicio', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await expect(page.getByRole('tab', { name: 'Inicio' })).toHaveAttribute('aria-selected', 'true');
});

test('no deja entrar con una contrasena mala', async ({ page }) => {
  await page.getByLabel('Usuario').fill('admin');
  await page.getByLabel('Contraseña', { exact: true }).fill('mala');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText(/incorrect/i)).toBeVisible();
});

test('un usuario nuevo crea una parcela y la riega', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill('Bancal de prueba');
  await page.getByLabel('Superficie (m2)').fill('4');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Bancal de prueba')).toBeVisible();

  await pestana(page, 'Riegos');
  await page.getByRole('button', { name: /Registrar riego/ }).click();
  await page.getByLabel('Minutos que estuvo abierta').fill('20');
  await expect(page.getByText('Calculado: 240 litros')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Bancal de prueba').first()).toBeVisible();
  await expect(page.getByText(/20 min, 240 litros/)).toBeVisible();
});

test('la grafica de agua por mes muestra el total y el coste', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await pestana(page, 'Estadísticas y dinero');
  await page.getByRole('button', { name: 'Agua por mes' }).click();
  await expect(page.getByText(/Coste del agua/)).toBeVisible();
  await page.getByRole('button', { name: 'Agua por parcela' }).click();
  await expect(page.getByText(/L\/m2/).first()).toBeVisible();
});

test('se puede agrandar el texto de la app', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  const titulo = page.getByRole('heading', { name: 'Mi huerto' });
  const antes = await titulo.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  await page.getByLabel('Mi cuenta').click();
  await page.getByRole('button', { name: 'Muy grande' }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  const despues = await page
    .getByRole('heading', { name: 'Mi huerto' })
    .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(despues).toBeGreaterThan(antes);
});

test('el inicio sencillo guia al usuario nuevo y apunta un riego', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Bancal fácil');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await pestana(page, 'Inicio');
  await expect(page.getByText('Segundo paso: qué has plantado')).toBeVisible();
  await page.getByRole('button', { name: 'Regar' }).click();
  await expect(page.getByText('¡Apuntado! Has regado Bancal fácil.')).toBeVisible();
  await expect(page.getByText('1 día seguido')).toBeVisible();
});

test('se puede pasar al modo completo', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await pestana(page, 'Cambiar a modo completo');
  await expect(page.getByRole('tab', { name: 'Parcelas' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Más' })).toBeVisible();
});

test('se puede cambiar la app a ingles', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByLabel('Mi cuenta').click();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
});

test('el goteo automatico apunta el riego del dia solo', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill('Bancal goteo');
  await page.getByRole('button', { name: 'Más datos (opcional)' }).click();
  await page.getByLabel('Número de goteros').fill('10');
  await page.getByRole('button', { name: /se apunta solo/ }).click();
  await page.getByLabel('Minutos de goteo al día').fill('30');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Goteo automático')).toBeVisible();
  await pestana(page, 'Riegos');
  await expect(page.getByText(/30 min, 10 litros - automático/)).toBeVisible();
});

test('el plano del huerto avisa de las plantas que se llevan mal', async ({ page }) => {
  await registrar(page, 'Eva', 'eva', 'clave12345');
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill('Bancal plano');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await pestana(page, 'Más');
  await page.getByRole('button', { name: 'Plano del huerto' }).click();
  await page.getByRole('button', { name: 'Fila 1, columna 1. vacía' }).click();
  await page.getByLabel('Buscar un cultivo').fill('tomate');
  await page.getByRole('button', { name: 'tomate', exact: true }).click();
  await page.getByRole('button', { name: 'Borrar búsqueda' }).click();
  await page.getByRole('button', { name: 'Ver todos los cultivos' }).click();
  await page.getByRole('button', { name: /^Fila 1, columna 1\. tomate/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Fila 1, columna 2. vacía' })).toBeFocused();
  await page.getByRole('button', { name: 'patata. Se lleva mal aquí' }).click();
  await expect(page.getByText(/están juntos y se llevan mal/)).toBeVisible();
});

test('se apunta una plaga con su tratamiento desde Mas', async ({ page }) => {
  await registrar(page, 'Luis', 'luis', 'clave12345');
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Bancal plagas');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await pestana(page, 'Plagas y tratamientos');
  await page.getByRole('button', { name: 'Apuntar plaga' }).click();
  await page.getByLabel('¿Qué has visto?').fill('Pulgón');
  await page.getByLabel('Tratamiento aplicado').fill('Jabón potásico');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByText('Tratamiento: Jabón potásico').click();
  await page.getByText('Funcionó', { exact: true }).click();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('button', { name: /Funcionó/ })).toBeVisible();
});

test('un riego borrado se puede recuperar', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Bancal uno');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Guardado')).toBeVisible();
  await pestana(page, 'Inicio');
  await page.getByRole('button', { name: 'Regar' }).click();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByText('Deshecho')).toBeVisible();
  await page.getByRole('button', { name: 'Regar' }).click();
  await pestana(page, 'Riegos');
  await expect(page.getByRole('heading', { name: /^Hoy, / })).toBeVisible();
  await page.getByRole('button', { name: /Bancal uno/ }).click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Borrar' }).click();
  await expect(page.getByRole('button', { name: /Bancal uno/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByRole('button', { name: /Bancal uno/ })).toBeVisible();
});

test('un formulario con cambios pregunta antes de cerrarse', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await pestana(page, 'Parcelas');
  await page.getByRole('button', { name: /Nueva parcela/ }).click();
  await page.getByLabel('Nombre').fill('A medias');
  page.once('dialog', (d) => d.dismiss());
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Nombre')).toHaveValue('A medias');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('se riega desde la tarjeta de la parcela', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Bancal dos');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('button', { name: 'Apuntar una siembra' })).toBeVisible();
  await pestana(page, 'Parcelas');
  const regar = page.getByRole('button', { name: 'Ya he regado Bancal dos' });
  await regar.click();
  await expect(page.getByText('Regada hoy')).toBeVisible();
  await expect(regar).toHaveCount(0);
  const nueva = await page.getByRole('button', { name: /Nueva parcela/ }).boundingBox();
  const aviso = await page.getByRole('button', { name: 'Deshacer' }).boundingBox();
  expect(aviso.y).toBeGreaterThanOrEqual(nueva.y + nueva.height);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(regar).toBeVisible();
});

test('probar sin cuenta se ve al abrir, sin tener que bajar', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Probar sin cuenta' })).toBeInViewport({ ratio: 1 });
});

test('se prueba sin cuenta y al registrarse no se pierde nada', async ({ page }) => {
  await revisar(page);
  await page.getByRole('button', { name: 'Probar sin cuenta' }).click();
  await saltarBienvenida(page);
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Macetas del balcón');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('button', { name: 'Apuntar una siembra' })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Estás probando sin cuenta/)).toBeVisible();
  await revisar(page);
  await page.getByLabel('Mi cuenta').click();
  await expect(page.getByRole('button', { name: 'Borrar lo que he apuntado' })).toBeVisible();
  await expect(page.getByText('Avisos de riego')).toHaveCount(0);
  await revisar(page);
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page.getByRole('checkbox', { name: /Llevar a mi cuenta/ }).waitFor();
  await revisar(page);
  await page.getByLabel('Nombre').fill('Ana');
  await page.getByLabel('Usuario').fill('ana');
  await page.getByLabel('Contraseña', { exact: true }).fill('clave12345');
  await page.getByLabel('Repetir contraseña').fill('clave12345');
  await page.getByRole('checkbox', { name: 'Tengo 14 años o más' }).click();
  await page.getByRole('checkbox', { name: /He leído y acepto/ }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Hola, Ana')).toBeVisible();
  await expect(page.getByText(/Estás probando sin cuenta/)).toHaveCount(0);
  await pestana(page, 'Parcelas');
  await expect(page.getByText('Macetas del balcón')).toBeVisible();
});

test('se apuntan semillas y al sembrarlas se descuentan', async ({ page }) => {
  await entrar(page, 'admin', 'admin123');
  await page.getByRole('tab', { name: 'Más' }).click();
  await expect(page.getByRole('button', { name: /Mis semillas/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Cambiar a modo completo/ }).click();
  await expect(page.getByRole('tab', { name: 'Parcelas' })).toBeVisible();
  await page.getByRole('tab', { name: 'Inicio' }).click();
  await page.getByLabel('Mi cuenta').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: /Cargar datos de ejemplo/ }).click();
  await page.getByRole('button', { name: 'Volver' }).first().click();
  await page.getByRole('tab', { name: 'Más' }).click();
  await page.getByRole('button', { name: /Mis semillas/ }).click();
  await revisar(page);
  await page.getByRole('button', { name: /Nuevas semillas/ }).click();
  await page.getByLabel('Cultivo').fill('Lechuga');
  await page.getByLabel('Variedad').fill('Romana');
  await page.getByLabel(/Semillas que quedan/).fill('50');
  await revisar(page);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('50 semillas')).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Sembrar Lechuga Romana' }).click();
  await expect(page.getByLabel('Variedad', { exact: true })).toHaveValue('Romana');
  await page.getByRole('button', { name: 'Parcela: Elegir' }).click();
  await page.getByRole('button', { name: 'Bancal 1', exact: true }).click();
  await page.getByLabel('Plantas o semillas').fill('8');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Guardado. Semillas que te quedan: 42')).toBeVisible();
  await expect(page.getByText('Lechuga Romana').first()).toBeVisible();
});

test('sembrar sin nada creado lleva paso a paso hasta la siembra', async ({ page }) => {
  await registrar(page, 'Ana', 'ana', 'clave12345');
  await page.getByRole('button', { name: 'Sembrar', exact: true }).click();
  await expect(page.getByText(/primero dinos dónde/)).toBeVisible();
  await revisar(page);
  await page.getByRole('button', { name: 'Crear mi parcela' }).click();
  await page.getByLabel('Nombre').fill('Terraza');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('dialog', { name: 'Nueva siembra' })).toBeVisible();
  await revisar(page);
  await page.getByLabel('Cultivo').fill('Lechuga');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Tus plantas tienen sed')).toBeVisible();
  await pestana(page, 'Siembras');
  await expect(page.getByRole('button', { name: /^Lechuga/ })).toBeVisible();
  await pestana(page, 'Temporadas');
  await expect(page.getByRole('button', { name: /1 siembra/ })).toBeVisible();
});
