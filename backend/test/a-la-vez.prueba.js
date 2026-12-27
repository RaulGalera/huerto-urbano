import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';
import { huellaDe } from '../src/huella.js';

const siembra = { id: 's1', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-11-01', cantidad: 5 };

async function preparar() {
  const entorno = crearEntorno();
  await entorno.pedir('POST', '/parcelas', { id: 'p1', nombre: 'Bancal' });
  await entorno.pedir('POST', '/temporadas', { id: 't1', nombre: 'Otoño', inicio: '2026-09-01' });
  await entorno.pedir('POST', '/siembras', siembra);
  const editar = (cambios, huella) =>
    entorno.pedir('PUT', '/siembras/s1' + (huella ? '?huella=' + huella : ''), { ...siembra, ...cambios });
  const guardada = async () => (await entorno.pedir('GET', '/siembras')).datos[0];
  return { ...entorno, editar, guardada };
}

test('con la huella de lo guardado se puede editar', async () => {
  const { editar, guardada } = await preparar();
  const r = await editar({ cantidad: 9 }, huellaDe(await guardada()));
  assert.equal(r.estado, 200);
  assert.equal((await guardada()).cantidad, 9);
});

test('si ha cambiado desde que se leyo responde 412 y no toca nada', async () => {
  const { editar, guardada } = await preparar();
  const vieja = huellaDe(await guardada());
  await editar({ notas: 'de luis' });
  assert.equal((await editar({ cantidad: 9 }, vieja)).estado, 412);
  assert.deepEqual(await guardada(), { ...siembra, notas: 'de luis' });
});

test('si cambia justo al escribir tampoco lo pisa', async () => {
  const { editar, guardada, almacen } = await preparar();
  const huella = huellaDe(await guardada());
  const escribir = almacen.escribirSiIgual;
  almacen.escribirSiIgual = async (...datos) => {
    await editar({ notas: 'de luis' });
    return escribir(...datos);
  };
  assert.equal((await editar({ cantidad: 9 }, huella)).estado, 412);
  assert.deepEqual(await guardada(), { ...siembra, notas: 'de luis' });
});

test('una edicion con huella no revive lo borrado, y sin huella se edita como siempre', async () => {
  const { editar, guardada, pedir } = await preparar();
  const huella = huellaDe(await guardada());
  await pedir('DELETE', '/siembras/s1');
  assert.equal((await editar({ cantidad: 9 }, huella)).estado, 412);
  assert.equal(await guardada(), undefined);
  assert.equal((await editar({ cantidad: 9 })).estado, 200);
});
