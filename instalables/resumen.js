const fs = require('fs');

const megas = (bytes) => (bytes / 1024 / 1024).toFixed(1) + ' MB';

function tabla(titulo, filas) {
  const lineas = filas.map(
    ([que, valor]) => '| ' + que + ' | ' + (typeof valor === 'number' ? megas(valor) : valor) + ' |',
  );
  return ['### ' + titulo, '', '| Prueba | Resultado |', '| --- | --- |', ...lineas, ''].join('\n');
}

function anotar(titulo, filas) {
  const texto = tabla(titulo, filas);
  console.log(texto);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto + '\n');
}

module.exports = { tabla, anotar };
