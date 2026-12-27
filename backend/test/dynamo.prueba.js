import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacenDynamo } from '../src/almacen-dynamo.js';

test('leerTodo sigue las paginas de DynamoDB', async () => {
  const llamadas = [];
  const paginas = [
    { Items: [{ pk: 'U#a', sk: 'parcelas#1', datos: { id: '1' } }], LastEvaluatedKey: { pk: 'U#a', sk: 'parcelas#1' } },
    { Items: [{ pk: 'U#a', sk: 'parcelas#2', datos: { id: '2' } }] },
  ];
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar: async (n, e) => (llamadas.push([n, e]), paginas.shift()) });
  const filas = await almacen.leerTodo('U#a');
  assert.deepEqual(
    filas.map((f) => f.sk),
    ['parcelas#1', 'parcelas#2'],
  );
  assert.equal(llamadas[1][1].ExclusiveStartKey.sk, 'parcelas#1');
});

test('escribirVarios va en lotes de 25 y reintenta lo que queda pendiente', async () => {
  const lotes = [];
  let primera = true;
  const almacen = crearAlmacenDynamo({
    tabla: 'T',
    esperar: async () => {},
    enviar: async (n, e) => {
      const peticiones = e.RequestItems.T;
      lotes.push(peticiones.length);
      if (primera) {
        primera = false;
        return { UnprocessedItems: { T: peticiones.slice(0, 3) } };
      }
      return {};
    },
  });
  const lista = Array.from({ length: 60 }, (_, i) => ({ sk: 'riegos#' + i, datos: { id: String(i) } }));
  await almacen.escribirVarios('U#a', lista);
  assert.deepEqual(
    lotes.sort((a, b) => a - b),
    [3, 10, 25, 25],
  );
});

test('si DynamoDB nunca acepta da error', async () => {
  const almacen = crearAlmacenDynamo({
    tabla: 'T',
    esperar: async () => {},
    enviar: async (n, e) => ({ UnprocessedItems: e.RequestItems }),
  });
  await assert.rejects(almacen.borrarVarios('U#a', ['x']));
});

test('leer devuelve null si no existe', async () => {
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar: async () => ({}) });
  assert.equal(await almacen.leer('U#a', 'PERFIL'), null);
});

test('contar pide solo el numero de filas y sigue las paginas', async () => {
  const llamadas = [];
  const paginas = [{ Count: 3, LastEvaluatedKey: { pk: 'U#a', sk: 'x' } }, { Count: 2 }];
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar: async (n, e) => (llamadas.push([n, e]), paginas.shift()) });
  assert.equal(await almacen.contar('U#a'), 5);
  assert.equal(llamadas[0][1].Select, 'COUNT');
  assert.equal(llamadas[1][1].ExclusiveStartKey.sk, 'x');
});

test('las estadisticas no leen las fotos', async () => {
  const llamadas = [];
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar: async (n, e) => (llamadas.push([n, e]), { Items: [] }) });
  await almacen.leerTodasLasFilas();
  assert.equal(llamadas[0][1].FilterExpression, 'begins_with(pk, :u)');
  assert.equal(llamadas[0][1].ExpressionAttributeValues[':u'], 'U#');
});

test('muchas escrituras van en varios lotes a la vez, pero nunca mas de ocho', async () => {
  let abiertos = 0;
  let maximo = 0;
  const escritos = [];
  const almacen = crearAlmacenDynamo({
    tabla: 'T',
    enviar: async (_, { RequestItems }) => {
      maximo = Math.max(maximo, ++abiertos);
      await new Promise((r) => setTimeout(r, 1));
      abiertos--;
      assert.ok(RequestItems.T.length <= 25);
      escritos.push(...RequestItems.T.map((x) => x.PutRequest.Item.sk));
      return {};
    },
  });
  const filas = Array.from({ length: 1010 }, (_, i) => ({ sk: 'riegos#' + i, datos: {} }));
  await almacen.escribirVarios('U#a', filas);
  assert.equal(maximo, 8);
  assert.deepEqual(new Set(escritos), new Set(filas.map((f) => f.sk)));
  assert.equal(escritos.length, 1010);
});

test('lee siempre lo ultimo que se ha escrito', async () => {
  const llamadas = [];
  const almacen = crearAlmacenDynamo({
    tabla: 'T',
    enviar: async (n, e) => (llamadas.push([n, e.ConsistentRead]), {}),
  });
  await almacen.leer('U#a', 'parcelas#p1');
  await almacen.leerTodo('U#a');
  assert.deepEqual(llamadas, [
    ['Get', true],
    ['Query', true],
  ]);
});

test('leerConSk y leerTodasLasFilas siguen las paginas', async () => {
  const llamadas = [];
  const fila = (pk) => ({ pk, sk: 'PERFIL', datos: { usuario: pk } });
  function nuevo() {
    const paginas = [{ Items: [fila('U#a')], LastEvaluatedKey: { pk: 'U#a', sk: 'PERFIL' } }, { Items: [fila('U#b')] }];
    return crearAlmacenDynamo({ tabla: 'T', enviar: async (n, e) => (llamadas.push(e), paginas.shift()) });
  }
  assert.deepEqual(
    (await nuevo().leerPerfiles()).map((p) => p.pk),
    ['U#a', 'U#b'],
  );
  assert.deepEqual(
    (await nuevo().leerTodasLasFilas()).map((f) => [f.pk, f.sk]),
    [
      ['U#a', 'PERFIL'],
      ['U#b', 'PERFIL'],
    ],
  );
  assert.equal(llamadas[0].ExpressionAttributeValues[':sk'], 'PERFIL');
  assert.equal(llamadas[1].ExclusiveStartKey.pk, 'U#a');
  assert.equal(llamadas[3].ExclusiveStartKey.pk, 'U#a');
});

test('escribirSiSigue solo guarda si la fila es la misma', async () => {
  const llamadas = [];
  let error = null;
  const almacen = crearAlmacenDynamo({
    tabla: 'T',
    enviar: async (n, e) => {
      llamadas.push([n, e]);
      if (error) throw error;
      return {};
    },
  });
  assert.equal(await almacen.escribirSiSigue('U#a', 'IOT', { creado: 'x' }), true);
  assert.equal(llamadas[0][1].ConditionExpression, '#datos.#creado = :creado');
  assert.equal(llamadas[0][1].ExpressionAttributeValues[':creado'], 'x');
  error = Object.assign(new Error('no'), { name: 'ConditionalCheckFailedException' });
  assert.equal(await almacen.escribirSiSigue('U#a', 'IOT', { creado: 'x' }), false);
  error = new Error('red');
  await assert.rejects(almacen.escribirSiSigue('U#a', 'IOT', { creado: 'x' }), /red/);
});

test('escribirSiIgual solo guarda si nadie ha cambiado la fila', async () => {
  let error = null;
  let puesto = null;
  const enviar = async (_, entrada) => {
    if (error) throw error;
    puesto = entrada;
  };
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar });
  assert.equal(await almacen.escribirSiIgual('U#a', 'siembras#s1', { n: 2 }, { n: 1 }), true);
  assert.deepEqual(puesto.Item, { pk: 'U#a', sk: 'siembras#s1', datos: { n: 2 } });
  assert.equal(puesto.ConditionExpression, '#datos = :antes');
  assert.deepEqual(puesto.ExpressionAttributeValues, { ':antes': { n: 1 } });
  error = Object.assign(new Error('no'), { name: 'ConditionalCheckFailedException' });
  assert.equal(await almacen.escribirSiIgual('U#a', 'siembras#s1', { n: 2 }, { n: 1 }), false);
});
