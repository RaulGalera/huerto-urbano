import fs from 'fs';
import path from 'path';
import { politica, proteger } from '../scripts/proteger-web';

const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');

test('la politica solo deja codigo propio y los servidores de la app', () => {
  const p = politica('https://api.ejemplo.com/v1');
  expect(p).toContain("default-src 'none'");
  expect(p).toContain("script-src 'self';");
  expect(p).toMatch(/connect-src [^;]*https:\/\/api\.ejemplo\.com;/);
  expect(politica('')).not.toContain('ejemplo');
});

test('con la region de Cognito no se puede mandar nada a otros servidores de Amazon', () => {
  const p = politica(
    'https://abc.execute-api.us-east-1.amazonaws.com',
    'us-east-1',
    'huerto-1.auth.us-east-1.amazoncognito.com',
  );
  expect(p).toContain('https://cognito-idp.us-east-1.amazonaws.com');
  expect(p).toContain('https://abc.execute-api.us-east-1.amazonaws.com');
  expect(p).toContain('https://huerto-1.auth.us-east-1.amazoncognito.com');
  expect(p).not.toContain('*.amazon');
  expect(politica('', '', '')).toContain('https://*.amazonaws.com');
});

test('se pone en la cabecera antes de cualquier codigo y una sola vez', () => {
  const uno = proteger(html);
  expect(uno.match(/Content-Security-Policy/g)).toHaveLength(1);
  expect(uno.indexOf('Content-Security-Policy')).toBeLessThan(uno.indexOf('<style'));
  expect(proteger(uno)).toBe(uno);
});

test('si la plantilla cambia y no cabe la politica, falla en vez de publicar sin ella', () => {
  expect(() => proteger('<html></html>')).toThrow('charset');
});

test('los servidores a los que llama la app estan en la politica', () => {
  const p = politica('');
  ['tiempo.js', 'clima.js', 'ubicacion.js'].forEach((f) => {
    const codigo = fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
    (codigo.match(/https:\/\/[a-z0-9.-]+/g) || []).forEach((url) =>
      expect([url, p.includes('https://*.' + url.split('.').slice(-2).join('.'))]).toEqual([url, true]),
    );
  });
});
