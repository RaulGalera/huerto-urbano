import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { comprimir } from '../src/comprimir.js';

const grande = {
  statusCode: 200,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify('riego '.repeat(500)),
};
const con = (valor) => ({ headers: { 'accept-encoding': valor } });

test('las respuestas grandes van comprimidas si el cliente lo admite', () => {
  const r = comprimir(con('gzip, deflate, br'), grande);
  assert.equal(r.isBase64Encoded, true);
  assert.equal(r.headers['content-encoding'], 'gzip');
  assert.equal(r.headers['content-type'], 'application/json');
  assert.ok(r.body.length < grande.body.length / 5);
  assert.equal(gunzipSync(Buffer.from(r.body, 'base64')).toString(), grande.body);
});

test('las pequenas, las vacias y los clientes sin gzip se quedan igual', () => {
  assert.equal(comprimir(con('br'), grande), grande);
  assert.equal(comprimir({}, grande), grande);
  const corta = { statusCode: 200, headers: {}, body: '{}' };
  assert.equal(comprimir(con('gzip'), corta), corta);
  const vacia = { statusCode: 204, headers: {} };
  assert.equal(comprimir(con('gzip'), vacia), vacia);
});
