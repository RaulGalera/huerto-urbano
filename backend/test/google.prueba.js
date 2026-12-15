import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';

const identidades = JSON.stringify([{ providerName: 'Google', userId: '123' }]);

test('un usuario que entra con Google queda marcado en su perfil', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/yo', undefined, {
    sub: 'g1',
    usuario: 'google_123',
    extraClaims: { name: 'Eva', identities: identidades },
  });
  assert.equal(r.estado, 200);
  assert.equal(r.datos.proveedor, 'google');
  assert.equal(r.datos.nombre, 'Eva');
  assert.equal(r.datos.legal, undefined);
});

test('un usuario normal no tiene proveedor y no se lo puede poner', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/yo');
  assert.equal(r.datos.proveedor, undefined);
  assert.equal((await pedir('PATCH', '/yo', { proveedor: 'google' })).estado, 400);
});

test('el usuario de Google acepta las condiciones y puede borrar su cuenta', async () => {
  const { pedir, borrados } = crearEntorno();
  const op = { sub: 'g1', usuario: 'google_123', extraClaims: { identities: identidades } };
  await pedir('GET', '/yo', undefined, op);
  const c = await pedir('PATCH', '/yo', { legal: { version: '2026-12-15', fecha: '2026-12-15T09:00:00.000Z' } }, op);
  assert.equal(c.estado, 200);
  assert.equal(c.datos.proveedor, 'google');
  assert.equal((await pedir('DELETE', '/yo', undefined, op)).estado, 204);
  assert.deepEqual(borrados, ['google_123']);
});
