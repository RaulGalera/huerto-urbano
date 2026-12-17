import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';

const JPEG =
  'data:image/jpeg;base64,' +
  Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8, 0xff, 0xd9]).toString('base64');
const PNG =
  'data:image/png;base64,' +
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]),
    Buffer.from('IEND'),
    Buffer.from([0xae, 0x42, 0x60, 0x82]),
  ]).toString('base64');

function jpegCon(texto) {
  return (
    'data:image/jpeg;base64,' +
    Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(texto), Buffer.from([0xff, 0xd9])]).toString(
      'base64',
    )
  );
}

test('se sube, se lee y se borra una foto', async () => {
  const { pedir } = crearEntorno();
  const s = await pedir('PUT', '/fotos/f1', { datos: JPEG });
  assert.equal(s.estado, 200);
  assert.deepEqual(s.datos, { id: 'f1', fecha: '2026-12-01T10:00:00.000Z' });
  const l = await pedir('GET', '/fotos/f1');
  assert.equal(l.datos.datos, JPEG);
  assert.equal((await pedir('PUT', '/fotos/f2', { datos: PNG })).estado, 200);
  assert.equal((await pedir('DELETE', '/fotos/f1')).estado, 204);
  assert.equal((await pedir('GET', '/fotos/f1')).estado, 404);
});

test('solo se aceptan imagenes de verdad y no muy grandes', async () => {
  const { pedir } = crearEntorno();
  const texto = 'data:image/jpeg;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64');
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: texto })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: 'data:text/html;base64,PGI+' })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: JPEG, otro: 1 })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: jpegCon('<script>alert(1)</script>') })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: jpegCon('<?php system($_GET[1]); ?>') })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: jpegCon('<svg onload=alert(1)>') })).estado, 400);
  const cortada =
    'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]).toString('base64');
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: cortada })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: 'data:image/svg+xml;base64,PHN2Zz4=' })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: 'data:image/gif;base64,R0lGODlh' })).estado, 400);
  assert.equal((await pedir('PUT', '/fotos/f1', { datos: JPEG + 'A'.repeat(350000) })).estado, 413);
  assert.equal((await pedir('PUT', '/fotos/mal!', { datos: JPEG })).estado, 400);
  assert.equal((await pedir('POST', '/fotos/f1', { datos: JPEG })).estado, 404);
});

test('nadie puede ver las fotos de otro usuario', async () => {
  const { pedir } = crearEntorno();
  await pedir('PUT', '/fotos/f1', { datos: JPEG });
  const luis = { sub: 'luis', usuario: 'luis' };
  assert.equal((await pedir('GET', '/fotos/f1', undefined, luis)).estado, 404);
  await pedir('DELETE', '/fotos/f1', undefined, luis);
  assert.equal((await pedir('GET', '/fotos/f1')).estado, 200);
});

test('la parcela guarda sus fotos y al borrarla se borran', async () => {
  const { pedir } = crearEntorno();
  await pedir('PUT', '/fotos/f1', { datos: JPEG });
  await pedir('PUT', '/fotos/f2', { datos: JPEG });
  const p = await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', fotos: ['f1', 'f2'] });
  assert.deepEqual(p.datos.fotos, ['f1', 'f2']);
  assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', fotos: ['f1', 'f1'] })).estado, 400);
  assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', fotos: 'f1' })).estado, 400);
  const muchas = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', fotos: muchas })).estado, 400);
  assert.equal((await pedir('DELETE', '/parcelas/p1')).estado, 204);
  assert.equal((await pedir('GET', '/fotos/f1')).estado, 404);
  assert.equal((await pedir('GET', '/fotos/f2')).estado, 404);
});

test('la foto de perfil se guarda en el perfil y se borra con la cuenta', async () => {
  const { pedir, almacen } = crearEntorno();
  await pedir('PUT', '/fotos/yo1', { datos: JPEG });
  assert.equal((await pedir('PATCH', '/yo', { foto: 'yo1' })).datos.foto, 'yo1');
  assert.equal((await pedir('PATCH', '/yo', { foto: 'no vale!' })).estado, 400);
  assert.equal((await pedir('PATCH', '/yo', { foto: '' })).datos.foto, '');
  assert.equal((await pedir('DELETE', '/yo')).estado, 204);
  assert.deepEqual(await almacen.leerTodo('F#ana'), []);
});

test('las fotos no se mezclan con los datos del huerto', async () => {
  const { pedir } = crearEntorno();
  await pedir('PUT', '/fotos/f1', { datos: JPEG });
  const d = (await pedir('GET', '/yo/datos')).datos;
  assert.equal(JSON.stringify(d).includes('base64'), false);
});

test('cada usuario tiene un maximo de fotos', async () => {
  const { pedir, almacen } = crearEntorno();
  const { MAX_FOTOS_USUARIO } = await import('../src/api.js');
  for (let i = 0; i < MAX_FOTOS_USUARIO; i++) await almacen.escribir('F#ana', 'f' + i, { id: 'f' + i });
  assert.equal((await pedir('PUT', '/fotos/nueva', { datos: JPEG })).estado, 409);
  assert.equal((await pedir('PUT', '/fotos/f0', { datos: JPEG })).estado, 200);
  assert.equal((await pedir('PUT', '/fotos/nueva', { datos: JPEG }, { sub: 'luis', usuario: 'luis' })).estado, 200);
});
