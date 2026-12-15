const fs = require('fs');
const path = require('path');

const version = process.argv[2] || '';
const partes = version.split('.').map(Number);
if (partes.length !== 3 || partes.some((n) => !Number.isInteger(n) || n < 0 || n > 99)) {
  console.error(`Version no valida: ${version}`);
  process.exit(1);
}

const archivo = path.join(__dirname, '..', 'app.json');
const app = JSON.parse(fs.readFileSync(archivo, 'utf8'));
if (app.expo.version !== version) {
  console.error(`El tag v${version} no coincide con la version de app.json (${app.expo.version})`);
  process.exit(1);
}

['package.json', 'escritorio/package.json'].forEach((nombre) => {
  const otra = JSON.parse(fs.readFileSync(path.join(__dirname, '..', nombre), 'utf8')).version;
  if (otra !== version) {
    console.error(`El tag v${version} no coincide con la version de ${nombre} (${otra})`);
    process.exit(1);
  }
});

app.expo.android.versionCode = partes[0] * 10000 + partes[1] * 100 + partes[2];
fs.writeFileSync(archivo, JSON.stringify(app, null, 2) + '\n');
console.log(`Version ${version}, versionCode ${app.expo.android.versionCode}`);
