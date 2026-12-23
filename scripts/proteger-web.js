const fs = require('fs');
const path = require('path');

const MARCA = '<meta charset="utf-8" />';

function politica(
  api = process.env.EXPO_PUBLIC_API_URL,
  region = process.env.EXPO_PUBLIC_COGNITO_REGION,
  dominio = process.env.EXPO_PUBLIC_COGNITO_DOMINIO,
) {
  const servidores = ["'self'", 'data:', 'blob:', 'https://*.open-meteo.com'];
  if (region) servidores.push('https://cognito-idp.' + region + '.amazonaws.com');
  else servidores.push('https://*.amazonaws.com', 'https://*.amazoncognito.com');
  if (dominio) servidores.push('https://' + dominio);
  if (api) servidores.push(new URL(api).origin);
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    'connect-src ' + servidores.join(' '),
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

function proteger(html, api) {
  if (html.includes('Content-Security-Policy')) return html;
  if (!html.includes(MARCA)) throw new Error('index.html no tiene la etiqueta charset donde va la politica');
  const etiqueta = '<meta http-equiv="Content-Security-Policy" content="' + politica(api) + '" />';
  return html.replace(MARCA, MARCA + '\n    ' + etiqueta + '\n    <meta name="referrer" content="no-referrer" />');
}

function protegerCarpeta(carpeta) {
  const archivo = path.join(carpeta, 'index.html');
  fs.writeFileSync(archivo, proteger(fs.readFileSync(archivo, 'utf8')));
}

if (require.main === module) protegerCarpeta(process.argv[2] || 'dist');

module.exports = { politica, proteger, protegerCarpeta };
