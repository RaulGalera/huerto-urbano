import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';

const parcela = { nombre: 'Bancal 1', metros: 6, aireLibre: 'si', gastos: 6, notas: 'Con compost' };

test('sin sesion devuelve 401', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/yo', undefined, { sub: null });
  assert.equal(r.estado, 401);
});

test('el perfil se crea la primera vez y se puede cambiar', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/yo');
  assert.equal(r.estado, 200);
  assert.deepEqual(r.datos, {
    id: 'ana',
    usuario: 'ana',
    nombre: 'ana',
    rol: 'usuario',
    creado: '2026-12-01T10:00:00.000Z',
  });
  const c = await pedir('PATCH', '/yo', {
    nombre: ' Ana ',
    idioma: 'en',
    tema: 'oscuro',
    texto: 'grande',
    modo: 'completo',
    avisos: true,
  });
  assert.equal(c.estado, 200);
  assert.equal(c.datos.nombre, 'Ana');
  assert.equal(c.datos.idioma, 'en');
  assert.equal(c.datos.modo, 'completo');
  assert.equal((await pedir('PATCH', '/yo', { modo: 'raro' })).estado, 400);
  assert.equal((await pedir('PATCH', '/yo', { rol: 'admin' })).estado, 400);
  assert.equal((await pedir('PATCH', '/yo', { tema: 'azul' })).estado, 400);
});

test('crear, listar, editar y borrar parcelas', async () => {
  const { pedir } = crearEntorno();
  const c = await pedir('POST', '/parcelas', parcela);
  assert.equal(c.estado, 201);
  assert.equal(c.datos.id, 'id0');
  const l = await pedir('GET', '/parcelas');
  assert.deepEqual(l.datos, [{ id: 'id0', ...parcela }]);
  const e = await pedir('PUT', '/parcelas/id0', { ...parcela, nombre: 'Bancal grande' });
  assert.equal(e.datos.nombre, 'Bancal grande');
  assert.equal((await pedir('DELETE', '/parcelas/id0')).estado, 204);
  assert.deepEqual((await pedir('GET', '/parcelas')).datos, []);
});

test('se respeta el id que manda la app y no se repite', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('POST', '/parcelas', { id: 'abc123', ...parcela })).datos.id, 'abc123');
  assert.equal((await pedir('POST', '/parcelas', { id: 'abc123', ...parcela })).estado, 409);
  assert.equal((await pedir('POST', '/parcelas', { id: 'no valido!', ...parcela })).estado, 400);
});

test('los datos de un usuario no los ve otro', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/parcelas', parcela);
  const otro = await pedir('GET', '/parcelas', undefined, { sub: 'luis', usuario: 'luis' });
  assert.deepEqual(otro.datos, []);
  await pedir('DELETE', '/parcelas/id0', undefined, { sub: 'luis', usuario: 'luis' });
  assert.equal((await pedir('GET', '/parcelas')).datos.length, 1);
});

test('valida los campos', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('POST', '/parcelas', { metros: 3 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', metros: -1 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', metros: '3' })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', raro: 1 })).estado, 400);
  await pedir('POST', '/parcelas', { id: 'p1', nombre: 'A' });
  assert.equal((await pedir('POST', '/riegos', { parcelaId: 'p1', fecha: '2026-02-30' })).estado, 400);
  assert.equal((await pedir('POST', '/riegos', { parcelaId: 'p1', fecha: '2026-02-28', litros: '' })).estado, 201);
  assert.equal((await pedir('POST', '/parcelas', 'esto no es json')).estado, 400);
  assert.equal((await pedir('PUT', '/parcelas/x1', { id: 'x2', ...parcela })).estado, 400);
});

test('borrar una parcela borra sus siembras, riegos y cosechas', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/temporadas', { id: 't1', nombre: 'Primavera', inicio: '2026-03-01', fin: '2026-06-30' });
  await pedir('POST', '/parcelas', { id: 'p1', nombre: 'Uno' });
  await pedir('POST', '/parcelas', { id: 'p2', nombre: 'Dos' });
  await pedir('POST', '/siembras', {
    id: 's1',
    cultivo: 'Tomate',
    parcelaId: 'p1',
    temporadaId: 't1',
    fecha: '2026-03-10',
  });
  await pedir('POST', '/siembras', {
    id: 's2',
    cultivo: 'Lechuga',
    parcelaId: 'p2',
    temporadaId: 't1',
    fecha: '2026-03-10',
  });
  await pedir('POST', '/riegos', { id: 'r1', parcelaId: 'p1', fecha: '2026-03-11', litros: 5 });
  await pedir('POST', '/riegos', { id: 'r2', parcelaId: 'p2', fecha: '2026-03-11', litros: 5 });
  await pedir('POST', '/cosechas', { id: 'c1', siembraId: 's1', fecha: '2026-05-01', kilos: 2 });
  await pedir('POST', '/cosechas', { id: 'c2', siembraId: 's2', fecha: '2026-05-01', kilos: 1 });
  await pedir('DELETE', '/parcelas/p1');
  const d = (await pedir('GET', '/yo/datos')).datos;
  assert.deepEqual(
    d.parcelas.map((x) => x.id),
    ['p2'],
  );
  assert.deepEqual(
    d.siembras.map((x) => x.id),
    ['s2'],
  );
  assert.deepEqual(
    d.riegos.map((x) => x.id),
    ['r2'],
  );
  assert.deepEqual(
    d.cosechas.map((x) => x.id),
    ['c2'],
  );
  await pedir('DELETE', '/temporadas/t1');
  const d2 = (await pedir('GET', '/yo/datos')).datos;
  assert.equal(d2.siembras.length, 0);
  assert.equal(d2.cosechas.length, 0);
  assert.equal(d2.riegos.length, 1);
});

test('importar sustituye los datos y exportar los devuelve', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/parcelas', { id: 'vieja', nombre: 'Vieja' });
  const local = {
    temporadas: [{ id: 't1', nombre: 'Primavera', inicio: '2026-03-01', fin: '2026-06-30' }],
    parcelas: [{ id: 'p1', nombre: 'Uno', metros: 2, notas: '' }],
    siembras: [
      { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-03-10', cantidad: 4, notas: '' },
    ],
    riegos: [{ id: 'r1', parcelaId: 'p1', fecha: '2026-03-11', litros: 5, metodo: 'Goteo' }],
    cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2026-05-01', kilos: 2.5, notas: '' }],
    ajustes: { ciudad: { nombre: 'Madrid', latitud: 40.4, longitud: -3.7 }, lluvias: { '2026-11-30': 6 } },
  };
  const r = await pedir('POST', '/importar', local);
  assert.equal(r.estado, 200);
  assert.equal(r.datos.importados, 5);
  const d = (await pedir('GET', '/yo/datos')).datos;
  assert.deepEqual(d.parcelas, [{ id: 'p1', nombre: 'Uno', metros: 2 }]);
  assert.deepEqual(d.ajustes, local.ajustes);
  assert.equal(d.perfil.usuario, 'ana');
  assert.equal(d.cosechas[0].kilos, 2.5);
});

test('importar rechaza datos malos sin tocar nada', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/parcelas', { id: 'p0', nombre: 'Cero' });
  assert.equal((await pedir('POST', '/importar', { parcelas: [{ nombre: 'Sin id' }] })).estado, 400);
  assert.equal(
    (
      await pedir('POST', '/importar', {
        parcelas: [
          { id: 'a', nombre: 'A' },
          { id: 'a', nombre: 'B' },
        ],
      })
    ).estado,
    400,
  );
  assert.equal((await pedir('POST', '/importar', { otra: [] })).estado, 400);
  assert.equal((await pedir('GET', '/parcelas')).datos.length, 1);
});

test('ajustes se guardan', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('PUT', '/ajustes', { ciudad: { nombre: 'Sevilla' } })).estado, 200);
  assert.deepEqual((await pedir('GET', '/yo/datos')).datos.ajustes, { ciudad: { nombre: 'Sevilla' } });
  assert.equal((await pedir('PUT', '/ajustes', [1])).estado, 400);
  assert.equal((await pedir('PUT', '/ajustes', { x: 'a'.repeat(30000) })).estado, 413);
});

test('la configuracion la cambia solo el admin', async () => {
  const { pedir } = crearEntorno();
  const config = { precioAgua: 2, impuestos: 0, precios: { tomate: 2.2 }, versionPrecios: 2 };
  assert.equal((await pedir('PUT', '/config', config)).estado, 403);
  assert.equal(
    (await pedir('PUT', '/config', config, { sub: 'jefe', usuario: 'jefe', grupos: '[admin]' })).estado,
    200,
  );
  assert.deepEqual((await pedir('GET', '/config')).datos, config);
  assert.equal(
    (await pedir('PUT', '/config', { precios: { tomate: -1 } }, { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] }))
      .estado,
    400,
  );
});

test('el admin lista usuarios, cambia roles y borra', async () => {
  const { pedir, borrados, roles } = crearEntorno();
  const admin = { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] };
  await pedir('GET', '/yo', undefined, admin);
  await pedir('POST', '/parcelas', parcela);
  assert.equal((await pedir('GET', '/usuarios')).estado, 403);
  const l = await pedir('GET', '/usuarios', undefined, admin);
  assert.deepEqual(l.datos.map((u) => u.id).sort(), ['ana', 'jefe']);
  assert.equal((await pedir('PATCH', '/usuarios/ana', { rol: 'admin' }, admin)).datos.rol, 'admin');
  assert.deepEqual(roles, [['ana', 'admin']]);
  assert.equal((await pedir('DELETE', '/usuarios/jefe', undefined, admin)).estado, 409);
  assert.equal((await pedir('DELETE', '/usuarios/nadie', undefined, admin)).estado, 404);
  assert.equal((await pedir('DELETE', '/usuarios/ana', undefined, admin)).estado, 204);
  assert.deepEqual(borrados, ['ana']);
  assert.equal((await pedir('GET', '/usuarios', undefined, admin)).datos.length, 1);
});

test('borrar mi cuenta borra todo y la cuenta de acceso', async () => {
  const { pedir, almacen, borrados } = crearEntorno();
  await pedir('POST', '/parcelas', parcela);
  await pedir('PUT', '/ajustes', { a: 1 });
  assert.equal((await pedir('DELETE', '/yo')).estado, 204);
  assert.deepEqual(await almacen.leerTodo('U#ana'), []);
  assert.deepEqual(borrados, ['ana']);
});

test('el ultimo admin no puede borrar su cuenta', async () => {
  const { pedir } = crearEntorno();
  const admin = { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] };
  await pedir('GET', '/yo', undefined, admin);
  assert.equal((await pedir('DELETE', '/yo', undefined, admin)).estado, 409);
});

test('ruta desconocida da 404 y un fallo interno da 500 sin detalles', async () => {
  const { pedir, almacen } = crearEntorno();
  assert.equal((await pedir('GET', '/nada')).estado, 404);
  assert.equal((await pedir('PATCH', '/parcelas')).estado, 404);
  almacen.leerTodo = async () => {
    throw new Error('secreto');
  };
  const r = await pedir('GET', '/parcelas');
  assert.equal(r.estado, 500);
  assert.deepEqual(r.datos, { error: 'Error interno' });
});

test('la peticion previa de CORS no pide sesion', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('OPTIONS', '/yo', undefined, { sub: null })).estado, 204);
});

test('la pagina para borrar la cuenta es publica y lleva el cliente de Cognito', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/borrar-cuenta', undefined, { sub: null });
  assert.equal(r.estado, 200);
  assert.match(r.html, /Borrar mi cuenta/);
  assert.match(r.html, /const CLIENTE = 'cli1'/);
});

test('las estadisticas suman los datos de todos y son solo para el admin', async () => {
  const { pedir } = crearEntorno();
  const admin = { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] };
  await pedir('POST', '/parcelas', { id: 'p1', nombre: 'Uno' });
  await pedir('POST', '/riegos', { id: 'r1', parcelaId: 'p1', fecha: '2026-03-11', litros: 5 });
  await pedir('POST', '/temporadas', { id: 't1', nombre: 'Primavera', inicio: '2026-03-01' });
  await pedir('POST', '/siembras', {
    id: 's1',
    cultivo: 'Tomate',
    parcelaId: 'p1',
    temporadaId: 't1',
    fecha: '2026-03-02',
  });
  await pedir('POST', '/cosechas', { id: 'c1', siembraId: 's1', fecha: '2026-05-01', kilos: 2.5 });
  await pedir('POST', '/parcelas', { id: 'p2', nombre: 'Dos' }, admin);
  assert.equal((await pedir('GET', '/estadisticas')).estado, 403);
  const r = await pedir('GET', '/estadisticas', undefined, admin);
  assert.deepEqual(r.datos, {
    usuarios: 2,
    parcelas: 2,
    siembras: 1,
    kilos: 2.5,
    litros: 5,
    porUsuario: { ana: 1, jefe: 1 },
  });
});

test('las estadisticas calculan los litros con los minutos y la parcela', async () => {
  const { pedir } = crearEntorno();
  const admin = { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] };
  await pedir('POST', '/parcelas', {
    id: 'p1',
    nombre: 'Uno',
    caudal: 10,
    goteros: 6,
    litrosGotero: 2,
    goteoAuto: 'si',
    goteoMinutos: 30,
    goteoDesde: '2026-03-01',
    gastos: 20,
    gastosCada: 'anio',
  });
  await pedir('POST', '/riegos', { id: 'r1', parcelaId: 'p1', fecha: '2026-03-11', metodo: 'Manguera', minutos: 4 });
  await pedir('POST', '/riegos', {
    id: 'r2',
    parcelaId: 'p1',
    fecha: '2026-03-12',
    metodo: 'Goteo',
    minutos: 30,
    auto: 'si',
  });
  await pedir('POST', '/riegos', { id: 'r3', parcelaId: 'p1', fecha: '2026-03-13', metodo: 'Regadera', regaderas: 2 });
  const r = await pedir('GET', '/estadisticas', undefined, admin);
  assert.equal(r.datos.litros, 40 + 6 + 20);
});

test('los campos nuevos de cosechas y parcelas se validan', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/temporadas', { id: 't1', nombre: 'Primavera', inicio: '2026-03-01' });
  await pedir('POST', '/parcelas', { id: 'p1', nombre: 'Uno' });
  await pedir('POST', '/siembras', {
    id: 's1',
    cultivo: 'Tomate',
    parcelaId: 'p1',
    temporadaId: 't1',
    fecha: '2026-03-02',
  });
  assert.equal(
    (
      await pedir('POST', '/cosechas', {
        siembraId: 's1',
        fecha: '2026-05-01',
        kilos: 2,
        destino: 'venta',
        precioVenta: 3,
      })
    ).estado,
    201,
  );
  assert.equal(
    (await pedir('POST', '/cosechas', { siembraId: 's1', fecha: '2026-05-01', kilos: 2, destino: 'regalo' })).estado,
    400,
  );
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'Uno', gastos: 5, gastosCada: 'semana' })).estado, 400);
  assert.equal(
    (
      await pedir('POST', '/parcelas', {
        nombre: 'Uno',
        gastos: 5,
        gastosCada: 'unico',
        gastosFecha: '2026-02-01',
        impuestos: 21,
      })
    ).estado,
    201,
  );
});

test('la parcela guarda su plano y se valida', async () => {
  const { pedir } = crearEntorno();
  const plano = { filas: 2, columnas: 2, celdas: ['tomate', ' lechuga ', '', 'cebolla'] };
  const c = await pedir('POST', '/parcelas', { ...parcela, plano });
  assert.equal(c.estado, 201);
  assert.deepEqual(c.datos.plano, { filas: 2, columnas: 2, celdas: ['tomate', 'lechuga', '', 'cebolla'] });
  const malos = [
    { filas: 2, columnas: 2, celdas: ['tomate'] },
    { filas: 0, columnas: 2, celdas: [] },
    { filas: 13, columnas: 1, celdas: Array(13).fill('') },
    { filas: 1, columnas: 1, celdas: [5] },
    { filas: 1, columnas: 1, celdas: ['x'.repeat(41)] },
    { filas: 1, columnas: 1, celdas: [''], extra: true },
    'plano',
  ];
  for (const p of malos) assert.equal((await pedir('POST', '/parcelas', { ...parcela, plano: p })).estado, 400);
  const i = await pedir('POST', '/importar', { parcelas: [{ id: 'p9', nombre: 'B', plano }] });
  assert.equal(i.estado < 300, true);
});

test('las plagas se guardan, se validan y se borran con su parcela', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/parcelas', { id: 'p1', nombre: 'Uno' });
  await pedir('POST', '/parcelas', { id: 'p2', nombre: 'Dos' });
  const plaga = {
    id: 'g1',
    parcelaId: 'p1',
    siembraId: 's1',
    fecha: '2026-05-01',
    clase: 'plaga',
    problema: 'Pulgón',
    tratamiento: 'Jabón potásico',
    resultado: 'bien',
    notas: 'En las hojas de abajo',
  };
  assert.equal((await pedir('POST', '/plagas', plaga)).estado, 201);
  assert.equal(
    (await pedir('PUT', '/plagas/g2', { parcelaId: 'p2', fecha: '2026-05-02', problema: 'Oídio' })).estado,
    200,
  );
  for (const malo of [
    { parcelaId: 'p1', fecha: '2026-05-01' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: 'Pulgón', clase: 'bicho' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: 'Pulgón', resultado: 'quizas' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: '<script>alert(1)</script>' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: 'Pulgón', tratamiento: 'javascript:alert(1)' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: 'Pulgón', siembraId: '../x' },
    { parcelaId: 'p1', fecha: '2026-05-01', problema: 'Pulgón', dosis: 3 },
  ])
    assert.equal((await pedir('POST', '/plagas', malo)).estado, 400);
  let d = (await pedir('GET', '/yo/datos')).datos;
  assert.deepEqual(
    d.plagas.find((x) => x.id === 'g1'),
    plaga,
  );
  await pedir('DELETE', '/parcelas/p1');
  d = (await pedir('GET', '/yo/datos')).datos;
  assert.deepEqual(
    d.plagas.map((x) => x.id),
    ['g2'],
  );
  const imp = await pedir('POST', '/importar', {
    plagas: [{ id: 'g3', parcelaId: 'p2', fecha: '2026-06-01', problema: 'Caracoles' }],
  });
  assert.equal(imp.estado, 200);
  d = (await pedir('GET', '/yo/datos')).datos;
  assert.deepEqual(
    d.plagas.map((x) => x.id),
    ['g3'],
  );
});

test('no se pueden guardar siembras, riegos ni cosechas de cosas que no existen', async () => {
  const { pedir } = crearEntorno();
  const siembra = { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-03-02' };
  assert.equal((await pedir('PUT', '/siembras/s1', siembra)).estado, 409);
  assert.equal((await pedir('POST', '/riegos', { parcelaId: 'p1', fecha: '2026-03-02' })).estado, 409);
  assert.equal((await pedir('POST', '/cosechas', { siembraId: 's1', fecha: '2026-05-01', kilos: 1 })).estado, 409);
  await pedir('PUT', '/parcelas/p1', { nombre: 'Uno' });
  assert.equal((await pedir('PUT', '/siembras/s1', siembra)).estado, 409);
  await pedir('PUT', '/temporadas/t1', { nombre: 'Primavera', inicio: '2026-03-01' });
  assert.equal((await pedir('PUT', '/siembras/s1', siembra)).estado, 200);
  assert.equal((await pedir('POST', '/riegos', { parcelaId: 'p1', fecha: '2026-03-02' })).estado, 201);
  assert.equal((await pedir('POST', '/cosechas', { siembraId: 's1', fecha: '2026-05-01', kilos: 1 })).estado, 201);
  assert.equal(
    (await pedir('POST', '/plagas', { parcelaId: 'p9', fecha: '2026-05-01', problema: 'Pulgón' })).estado,
    409,
  );
  const otro = { sub: 'luis', usuario: 'luis' };
  assert.equal((await pedir('POST', '/riegos', { parcelaId: 'p1', fecha: '2026-03-02' }, otro)).estado, 409);
});

test('la siembra guarda la variedad y no deja meter codigo', async () => {
  const { pedir } = crearEntorno();
  await pedir('PUT', '/temporadas/t1', { nombre: 'Primavera', inicio: '2026-03-01' });
  await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal' });
  const base = { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20' };
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, variedad: ' Raf ' })).datos.variedad, 'Raf');
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, variedad: '' })).datos.variedad, undefined);
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, variedad: '<b>' })).estado, 400);
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, variedad: 'a'.repeat(101) })).estado, 400);
});

test('la siembra dice si es de semilla o de plantel', async () => {
  const { pedir } = crearEntorno();
  await pedir('PUT', '/temporadas/t1', { nombre: 'Primavera', inicio: '2026-03-01' });
  await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal' });
  const base = { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20' };
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, origen: 'semilla' })).datos.origen, 'semilla');
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, origen: 'plantel' })).datos.origen, 'plantel');
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, origen: '' })).datos.origen, undefined);
  assert.equal((await pedir('PUT', '/siembras/s1', { ...base, origen: 'otro' })).estado, 400);
});

test('las semillas se guardan, se validan, se importan y se borran', async () => {
  const { pedir } = crearEntorno();
  const semilla = { cultivo: 'Tomate', variedad: 'Raf', cantidad: 30, caducidad: '2028-01-01' };
  assert.equal((await pedir('PUT', '/semillas/e1', semilla)).estado, 200);
  assert.deepEqual((await pedir('GET', '/yo/datos')).datos.semillas, [{ id: 'e1', ...semilla }]);
  for (const malo of [
    { variedad: 'Raf' },
    { ...semilla, cantidad: -1 },
    { ...semilla, caducidad: 'ayer' },
    { ...semilla, cultivo: '<b>' },
    { ...semilla, otro: 1 },
  ])
    assert.equal((await pedir('POST', '/semillas', malo)).estado, 400);
  assert.equal((await pedir('DELETE', '/semillas/e1')).estado, 204);
  assert.equal((await pedir('POST', '/importar', { semillas: [{ id: 'e2', cultivo: 'Ajo' }] })).estado, 200);
  assert.equal((await pedir('GET', '/semillas')).datos[0].cultivo, 'Ajo');
});
