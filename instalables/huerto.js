const { expect } = require('@playwright/test');
const { soloVisible } = require('./visible');

const ESPERA = 20000;
const PARCELA = 'Bancal de prueba';
const PLANTA = 'Tomate';

const boton = (page, nombre) => page.getByRole('button', { name: nombre });
const pestana = (page, nombre) => page.getByRole('tab', { name: nombre }).click();

async function entrarSinCuenta(page) {
  await boton(page, 'Probar sin cuenta').click({ timeout: ESPERA });
  await boton(page, 'Saltar').click();
  await expect(boton(page, 'Crear mi parcela')).toBeVisible();
}

async function crearParcela(page) {
  await boton(page, 'Crear mi parcela').click();
  await page.getByLabel('Nombre').fill(PARCELA);
  await boton(page, 'Guardar').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

async function ponerHoy(page, campo) {
  const fecha = boton(page, campo + ': Elegir fecha');
  if (!(await fecha.count())) return;
  await fecha.click();
  await boton(page, 'Hoy').click();
  await expect(fecha).toHaveCount(0);
}

async function crearTemporada(page) {
  await pestana(page, 'Inicio');
  const crear = boton(page, 'Crear la temporada');
  await expect(crear.or(boton(page, 'Apuntar una siembra'))).toBeVisible();
  if (!(await crear.count())) return;
  await crear.click();
  const nombre = page.getByRole('dialog').getByLabel('Nombre');
  await nombre.waitFor();
  if (!(await nombre.inputValue())) await nombre.fill('Temporada de prueba');
  await ponerHoy(page, 'Fecha de inicio');
  await ponerHoy(page, 'Fecha de fin');
  await boton(page, 'Guardar').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

async function sembrar(page) {
  await pestana(page, 'Siembras');
  await boton(page, 'Nueva siembra').click();
  await page.getByLabel('Cultivo').fill(PLANTA);
  await boton(page, 'Guardar').click();
  await expect(boton(page, new RegExp('^' + PLANTA))).toBeVisible();
}

async function regar(page) {
  await pestana(page, 'Inicio');
  await boton(page, 'Ya he regado ' + PARCELA).click();
  await expect(page.getByText('Has regado ' + PARCELA)).toBeVisible();
}

async function crearHuerto(page) {
  soloVisible(page);
  await entrarSinCuenta(page);
  await crearParcela(page);
  await crearTemporada(page);
  await sembrar(page);
  await regar(page);
}

async function comprobarHuerto(page, foto = async () => {}) {
  soloVisible(page);
  await expect(page.getByText(/Estás probando sin cuenta/)).toBeVisible({ timeout: ESPERA });
  await expect(page.getByText(PLANTA, { exact: true })).toBeVisible();
  await expect(boton(page, 'Ya he regado ' + PARCELA)).toHaveCount(0);
  await foto('inicio');
  await pestana(page, 'Siembras');
  await expect(boton(page, new RegExp('^' + PLANTA))).toBeVisible();
  await foto('siembras');
  await pestana(page, 'Riegos');
  await expect(boton(page, new RegExp(PARCELA))).toBeVisible();
  await foto('riegos');
  await pestana(page, 'Inicio');
}

async function probarServidor(page) {
  await boton(page, 'Crear cuenta').click();
  await boton(page, /Ya tengo cuenta/).click();
  await page.getByLabel('Usuario').fill('prueba.instalador');
  await page.getByLabel('Contraseña', { exact: true }).fill('no-es-una-cuenta');
  await boton(page, 'Entrar').click();
  const aviso = page.getByRole('alert').filter({ hasText: /\S/ }).first();
  await expect(aviso).toBeVisible({ timeout: ESPERA });
  return (await aviso.innerText()).replace(/\p{Co}/gu, '').trim();
}

module.exports = { crearHuerto, comprobarHuerto, probarServidor };
