const fs = require('fs');
const path = require('path');
const builder = require('electron-builder');
const { protegerCarpeta } = require('../scripts/proteger-web');

const raiz = path.join(__dirname, '..');
const web = path.join(raiz, 'dist', 'index.html');
if (!fs.existsSync(web)) {
  console.error('Falta el export web. Ejecuta antes: npx expo export --platform web');
  process.exit(1);
}

protegerCarpeta(path.join(raiz, 'dist'));

const version = require(path.join(raiz, 'app.json')).expo.version;
fs.copyFileSync(path.join(raiz, 'assets', 'icon.png'), path.join(__dirname, 'icono.png'));

builder
  .build({
    targets: builder.Platform.WINDOWS.createTarget(['nsis'], builder.Arch.x64),
    config: {
      appId: 'com.huertourbano.app',
      productName: 'Huerto Urbano',
      copyright: 'Huerto Urbano',
      extraMetadata: { version },
      directories: { output: path.join(__dirname, 'salida') },
      files: ['main.js', 'icono.png', 'package.json'],
      extraResources: [{ from: path.join(raiz, 'dist'), to: 'web' }],
      electronLanguages: ['es', 'en-US'],
      electronFuses: {
        runAsNode: false,
        enableNodeOptionsEnvironmentVariable: false,
        enableNodeCliInspectArguments: false,
        onlyLoadAppFromAsar: true,
      },
      win: { icon: 'icono.png', target: 'nsis' },
      nsis: {
        oneClick: false,
        perMachine: false,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true,
        shortcutName: 'Huerto Urbano',
        artifactName: 'huerto-urbano-v${version}-windows.${ext}',
      },
    },
  })
  .then((archivos) => archivos.forEach((a) => console.log(a)))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
