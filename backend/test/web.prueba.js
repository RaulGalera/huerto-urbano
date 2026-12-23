import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const GUION = join(import.meta.dirname, '..', 'subir-web.sh');

test('subir la web comprime el codigo y publica index.html despues de lo que necesita', (t) => {
  const base = mkdtempSync(join(tmpdir(), 'web-'));
  t.after(() => rmSync(base, { recursive: true }));
  const web = join(base, 'dist');
  const bin = join(base, 'bin');
  mkdirSync(web);
  mkdirSync(bin);
  writeFileSync(join(web, 'app.js'), 'const a = 1;');
  writeFileSync(join(web, 'letra.ttf'), 'letras');
  writeFileSync(join(web, 'index.html'), '<html></html>');
  const registro = join(base, 'registro');
  writeFileSync(join(bin, 'aws'), '#!/bin/sh\necho "$@" >> "' + registro + '"\n');
  chmodSync(join(bin, 'aws'), 0o755);

  execFileSync('bash', [GUION, web, 'cubeta'], { env: { ...process.env, PATH: bin + ':' + process.env.PATH } });

  assert.equal(gunzipSync(readFileSync(join(web, 'app.js'))).toString(), 'const a = 1;');
  assert.equal(gunzipSync(readFileSync(join(web, 'letra.ttf'))).toString(), 'letras');
  assert.equal(readFileSync(join(web, 'index.html'), 'utf8'), '<html></html>');

  const pasos = readFileSync(registro, 'utf8').trim().split('\n');
  const indice = pasos.findIndex((p) => p.startsWith('s3 cp') && p.includes('index.html'));
  const comprimidos = pasos.filter((p) => p.includes('--content-encoding gzip'));
  assert.equal(comprimidos.length, 4);
  assert.ok(comprimidos.every((p) => p.includes('immutable')));
  assert.ok(pasos.slice(0, indice).some((p) => p.includes('*.js') && p.includes('gzip')));
  assert.ok(pasos.slice(0, indice).every((p) => !(p.includes('gzip') && p.includes('--delete'))));
  assert.ok(pasos[indice].includes('no-cache'));
  const vuelta = pasos.findIndex((p) => p.includes('s3://cubeta/auth') && p.includes('text/html'));
  assert.ok(vuelta > indice);
  assert.ok(pasos.some((p) => p.includes('--exclude auth') && p.includes('--delete')));
});
