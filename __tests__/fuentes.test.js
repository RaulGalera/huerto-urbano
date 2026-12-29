const fs = require('fs');
const path = require('path');
const iconos = require('../assets/fuentes/iconos.json');
const { iconosUsados } = require('../scripts/recortar-fuentes');

test('la letra de iconos lleva todos los que usa la app: si falta alguno, npm run fuentes', () => {
  expect(iconos).toEqual(iconosUsados());
  expect(iconos).toHaveProperty('leaf');
});

test('las letras incluidas pesan poco', () => {
  const carpeta = path.join(__dirname, '..', 'assets', 'fuentes');
  const pesos = fs.readdirSync(carpeta).map((f) => fs.statSync(path.join(carpeta, f)).size);
  expect(Math.max(...pesos)).toBeLessThan(80 * 1024);
});
