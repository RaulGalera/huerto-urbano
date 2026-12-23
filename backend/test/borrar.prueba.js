import test from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';

test('borrar un riego no lee el huerto entero y una cosecha se lleva sus fotos', async () => {
  const { almacen, pedir } = crearEntorno();
  await almacen.escribir('U#ana', 'riegos#r1', { id: 'r1' });
  await almacen.escribir('U#ana', 'riegos#r2', { id: 'r2' });
  await almacen.escribir('U#ana', 'cosechas#c1', { id: 'c1', fotos: ['f1'] });
  await almacen.escribir('F#ana', 'f1', { id: 'f1' });
  const leerTodo = almacen.leerTodo;
  almacen.leerTodo = async () => assert.fail('no hace falta leerlo todo');
  assert.equal((await pedir('DELETE', '/riegos/r1')).estado, 204);
  assert.equal((await pedir('DELETE', '/cosechas/c1')).estado, 204);
  assert.equal((await pedir('DELETE', '/plagas/noexiste')).estado, 204);
  almacen.leerTodo = leerTodo;
  assert.deepEqual((await almacen.leerTodo('U#ana')).map((f) => f.sk).sort(), ['PERFIL', 'riegos#r2']);
  assert.deepEqual(await almacen.leerTodo('F#ana'), []);
});
