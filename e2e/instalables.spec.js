const { test } = require('@playwright/test');
const { preparar } = require('./ayuda');
const { crearHuerto, comprobarHuerto } = require('../instalables/huerto');

test('los pasos con los que se prueban los instalables valen en esta versión', async ({ page }) => {
  await preparar(page);
  await crearHuerto(page);
  await page.reload();
  await comprobarHuerto(page);
});
