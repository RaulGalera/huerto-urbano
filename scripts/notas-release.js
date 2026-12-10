const fs = require('fs');
const path = require('path');

const version = process.argv[2] || '';
const texto = fs.readFileSync(path.join(__dirname, '..', 'CHANGELOG.md'), 'utf8');
const lineas = texto.split('\n');
const inicio = lineas.findIndex((l) => l.startsWith(`## [${version}]`));
if (inicio === -1) {
  console.error(`No hay seccion ${version} en el CHANGELOG`);
  process.exit(1);
}
let fin = lineas.findIndex((l, i) => i > inicio && l.startsWith('## '));
if (fin === -1) fin = lineas.length;
const notas = lineas
  .slice(inicio + 1, fin)
  .join('\n')
  .trim();
const enlaces = notas
  .split('\n')
  .filter((l) => !/^\[[^\]]+\]:\s/.test(l))
  .join('\n')
  .trim();
console.log(enlaces);
console.log(
  '\nPara instalarla en Android descarga el archivo .apk y ábrelo en el móvil. Puede que tengas que permitir instalar apps de origen desconocido.',
);
