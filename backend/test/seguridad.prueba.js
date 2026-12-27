import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';
import { handler as alta } from '../src/alta.js';
import { paginaBorrar } from '../src/pagina-borrar.js';
import { validarAjustes, validarConfig, validarImportacion } from '../src/validar.js';
import { Fallo } from '../src/fallo.js';

const parcela = { nombre: 'Bancal 1', metros: 6 };
const luis = { sub: 'luis', usuario: 'luis' };
const jefe = { sub: 'jefe', usuario: 'jefe', grupos: ['admin'] };

function falla(fn, estado) {
  assert.throws(fn, (e) => e instanceof Fallo && e.estado === estado);
}

test('un usuario normal no entra en las rutas de admin', async () => {
  const { pedir, borrados, roles } = crearEntorno();
  await pedir('GET', '/yo', undefined, luis);
  assert.equal((await pedir('GET', '/usuarios')).estado, 403);
  assert.equal((await pedir('PATCH', '/usuarios/luis', { rol: 'admin' })).estado, 403);
  assert.equal((await pedir('DELETE', '/usuarios/luis')).estado, 403);
  assert.equal((await pedir('PUT', '/config', { precioAgua: 1 })).estado, 403);
  assert.equal((await pedir('GET', '/estadisticas')).estado, 403);
  assert.deepEqual(borrados, []);
  assert.deepEqual(roles, []);
});

test('el grupo admin tiene que llamarse exactamente admin', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('GET', '/usuarios', undefined, { grupos: '[administrador]' })).estado, 403);
  assert.equal((await pedir('GET', '/usuarios', undefined, { grupos: 'superadmin' })).estado, 403);
  assert.equal((await pedir('GET', '/usuarios', undefined, { grupos: '[admin]' })).estado, 200);
  assert.equal((await pedir('GET', '/usuarios', undefined, { grupos: 'otro admin' })).estado, 200);
});

test('nadie se hace admin cambiando su perfil', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('PATCH', '/yo', { rol: 'admin' })).estado, 400);
  assert.equal((await pedir('PATCH', '/yo', { usuario: 'jefe' })).estado, 400);
  assert.equal((await pedir('PATCH', '/yo', { creado: '2000-01-01' })).estado, 400);
  const yo = await pedir('GET', '/yo');
  assert.equal(yo.datos.rol, 'usuario');
  assert.equal(yo.datos.usuario, 'ana');
});

test('si a alguien le quitan el grupo admin su perfil vuelve a usuario', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('GET', '/yo', undefined, { grupos: ['admin'] })).datos.rol, 'admin');
  assert.equal((await pedir('GET', '/yo')).datos.rol, 'usuario');
});

test('el admin no puede cambiarse el rol a si mismo ni tocar usuarios que no existen', async () => {
  const { pedir } = crearEntorno();
  await pedir('GET', '/yo', undefined, jefe);
  assert.equal((await pedir('PATCH', '/usuarios/jefe', { rol: 'usuario' }, jefe)).estado, 409);
  assert.equal((await pedir('DELETE', '/usuarios/jefe', undefined, jefe)).estado, 409);
  assert.equal((await pedir('DELETE', '/usuarios/nadie', undefined, jefe)).estado, 404);
  await pedir('GET', '/yo', undefined, luis);
  assert.equal((await pedir('PATCH', '/usuarios/luis', { rol: 'dios' }, jefe)).estado, 400);
  assert.equal((await pedir('PATCH', '/usuarios/luis', undefined, jefe)).estado, 400);
});

test('editar con el id de otro usuario no cambia sus datos', async () => {
  const { pedir } = crearEntorno();
  await pedir('POST', '/parcelas', { id: 'p1', ...parcela }, luis);
  const r = await pedir('PUT', '/parcelas/p1', { ...parcela, nombre: 'Robada' });
  assert.equal(r.estado, 200);
  assert.equal((await pedir('GET', '/parcelas', undefined, luis)).datos[0].nombre, 'Bancal 1');
  assert.equal((await pedir('GET', '/yo/datos', undefined, luis)).datos.parcelas.length, 1);
});

test('los campos con nombres raros se rechazan sin fallo interno', async () => {
  const { pedir } = crearEntorno();
  for (const campo of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']) {
    const cuerpo = '{"nombre":"A","' + campo + '":"x"}';
    assert.equal((await pedir('POST', '/parcelas', cuerpo)).estado, 400, campo);
    assert.equal((await pedir('PATCH', '/yo', '{"' + campo + '":"x"}')).estado, 400, campo);
  }
  const yo = await pedir('GET', '/yo');
  assert.equal(Object.hasOwn(yo.datos, 'constructor'), false);
  assert.equal(Object.hasOwn(yo.datos, 'toString'), false);
});

test('las rutas con ids raros o mal codificados no llegan a la base de datos', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('GET', '/parcelas/%E0%A4%A')).estado, 400);
  assert.equal((await pedir('PUT', '/parcelas/a%23b', parcela)).estado, 400);
  assert.equal((await pedir('PUT', '/parcelas/..%2F..', parcela)).estado, 400);
  assert.equal((await pedir('DELETE', '/parcelas/' + 'x'.repeat(41))).estado, 400);
  assert.equal((await pedir('GET', '/constructor')).estado, 404);
  assert.equal((await pedir('POST', '/constructor', {})).estado, 404);
  assert.equal((await pedir('GET', '/parcelas/p1/otra')).estado, 404);
  assert.equal((await pedir('PUT', '/parcelas/p1', { id: 'p2', ...parcela })).estado, 400);
});

test('el cuerpo tiene que ser JSON de tamano razonable', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('POST', '/parcelas', '{nombre:')).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', '[1,2]')).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', 'null')).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', 'x'.repeat(1000001))).estado, 413);
  assert.equal((await pedir('POST', '/parcelas', parcela, { base64: true })).estado, 201);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'a'.repeat(101) })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', notas: 'a'.repeat(2001) })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', metros: 1e9 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: '   ' })).estado, 400);
});

test('las fechas imposibles se rechazan', async () => {
  const { pedir } = crearEntorno();
  for (const inicio of ['2026-02-30', '2026-13-01', '01/02/2026', '2026-1-1', 20260101]) {
    assert.equal((await pedir('POST', '/temporadas', { nombre: 'T', inicio })).estado, 400, String(inicio));
  }
  assert.equal((await pedir('POST', '/temporadas', { nombre: 'T', inicio: '2028-02-29' })).estado, 201);
});

test('todas las respuestas llevan cabeceras de seguridad', async () => {
  const { pedir } = crearEntorno();
  for (const r of [
    await pedir('GET', '/yo'),
    await pedir('GET', '/nada'),
    await pedir('OPTIONS', '/yo', undefined, { sub: null }),
  ]) {
    assert.equal(r.cabeceras['x-content-type-options'], 'nosniff');
    assert.equal(r.cabeceras['cache-control'], 'no-store');
  }
  const p = await pedir('GET', '/borrar-cuenta', undefined, { sub: null });
  assert.equal(p.cabeceras['x-frame-options'], 'DENY');
  assert.match(p.cabeceras['content-security-policy'], /frame-ancestors 'none'/);
  assert.match(p.cabeceras['content-security-policy'], /default-src 'none'/);
});

test('los errores internos no se envian al cliente', async () => {
  const { pedir, almacen } = crearEntorno();
  almacen.leer = async () => {
    throw new Error('ConditionalCheckFailed en tabla secreta');
  };
  const r = await pedir('GET', '/yo');
  assert.equal(r.estado, 500);
  assert.deepEqual(r.datos, { error: 'Error interno' });
});

test('la pagina de borrar cuenta no deja meter codigo por la configuracion', () => {
  const html = paginaBorrar({ region: "us-east-1';alert(1);'", cliente: '<script>x</script>' });
  assert.equal(html.includes("alert(1);'"), false);
  assert.equal(html.includes('<script>x'), false);
  assert.match(html, /const REGION = 'us-east-1alert1';/);
});

test('el alta confirma el usuario y no toca nada mas', async () => {
  const evento = {
    userName: 'ana',
    request: { userAttributes: {} },
    response: { autoConfirmUser: false, autoVerifyEmail: false },
  };
  const r = await alta(evento);
  assert.equal(r.response.autoConfirmUser, true);
  assert.equal(r.response.autoVerifyEmail, false);
});

test('la configuracion solo admite precios y numeros con sentido', () => {
  assert.deepEqual(validarConfig({ precioAgua: 2, impuestos: 21, versionPrecios: 3, precios: { tomate: 1.5 } }), {
    precioAgua: 2,
    impuestos: 21,
    versionPrecios: 3,
    precios: { tomate: 1.5 },
  });
  falla(() => validarConfig({ precioAgua: -1 }), 400);
  falla(() => validarConfig({ impuestos: Infinity }), 400);
  falla(() => validarConfig({ versionPrecios: 1.5 }), 400);
  falla(() => validarConfig({ precios: { tomate: '1' } }), 400);
  falla(() => validarConfig({ precios: { ['x'.repeat(41)]: 1 } }), 400);
  const muchos = {};
  for (let i = 0; i < 201; i++) muchos['c' + i] = 1;
  falla(() => validarConfig({ precios: muchos }), 400);
  falla(() => validarConfig({ admin: true }), 400);
  falla(() => validarConfig([]), 400);
});

test('los ajustes y la importacion tienen limite', () => {
  falla(() => validarAjustes({ x: 'a'.repeat(20001) }), 413);
  falla(() => validarAjustes('hola'), 400);
  const parcelas = [];
  for (let i = 0; i < 5001; i++) parcelas.push({ id: 'p' + i, nombre: 'P' });
  falla(() => validarImportacion({ parcelas }), 413);
  falla(() => validarImportacion({ usuarios: [] }), 400);
  falla(() => validarImportacion({ parcelas: {} }), 400);
  falla(() => validarImportacion({ parcelas: [{ id: 'a#b', nombre: 'P' }] }), 400);
  assert.deepEqual(validarImportacion({}), { elementos: [], ajustes: null });
});

test('cada usuario tiene un maximo de registros', async () => {
  const { pedir, almacen } = crearEntorno();
  const { MAX_FILAS_USUARIO } = await import('../src/elementos.js');
  await almacen.escribirVarios(
    'U#ana',
    Array.from({ length: MAX_FILAS_USUARIO }, (_, i) => ({ sk: 'temporadas#t' + i, datos: { id: 't' + i } })),
  );
  const r = await pedir('POST', '/temporadas', { nombre: 'Otra', inicio: '2026-01-01' });
  assert.equal(r.estado, 409);
  const luis = await pedir(
    'POST',
    '/temporadas',
    { nombre: 'Otra', inicio: '2026-01-01' },
    { sub: 'luis', usuario: 'luis' },
  );
  assert.equal(luis.estado, 201);
});

test('el maximo de registros tambien vale al guardar con PUT', async () => {
  const { pedir, almacen } = crearEntorno();
  const { MAX_FILAS_USUARIO } = await import('../src/elementos.js');
  await almacen.escribirVarios(
    'U#ana',
    Array.from({ length: MAX_FILAS_USUARIO }, (_, i) => ({ sk: 'temporadas#t' + i, datos: { id: 't' + i } })),
  );
  const nueva = await pedir('PUT', '/temporadas/nueva1', { nombre: 'Otra', inicio: '2026-01-01' });
  assert.equal(nueva.estado, 409);
  const cambio = await pedir('PUT', '/temporadas/t1', { nombre: 'Cambiada', inicio: '2026-01-01' });
  assert.equal(cambio.estado, 200);
  assert.equal((await almacen.leerTodo('U#ana')).length, MAX_FILAS_USUARIO + 1);
});

test('no se puede guardar codigo en ningun texto', async () => {
  const { pedir } = crearEntorno();
  const malos = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    'javascript:alert(1)',
    'hola onload = robar()',
    '${process.env}',
    '`rm -rf`',
    '$(whoami)',
    '=HYPERLINK("http://x")',
    "x'; DROP TABLE usuarios; --",
    "' or 1=1",
    'linea\u0000nula',
  ];
  for (const m of malos) {
    assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: m })).estado, 400, m);
    assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', notas: m })).estado, 400, m);
    assert.equal((await pedir('PATCH', '/yo', { nombre: m })).estado, 400, m);
  }
  const plano = { filas: 1, columnas: 1, celdas: ['<b>'] };
  assert.equal((await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal', plano })).estado, 400);
  falla(() => validarAjustes({ ciudad: { nombre: '<svg onload=x>' } }), 400);
  falla(() => validarConfig({ precios: { '<b>': 1 } }), 400);
});

test('los textos normales con tildes y signos se siguen guardando', async () => {
  const { pedir } = crearEntorno();
  const notas = 'Regué 5 L (más o menos); ¿mañana? ¡Sí! Tomate cherry 50% + abono, 1-2 días. Ana & Luis: "ok"';
  const r = await pedir('PUT', '/parcelas/p1', { nombre: 'Bancal Ñandú', notas });
  assert.equal(r.estado, 200);
  assert.equal(r.datos.notas, notas);
  assert.equal((await pedir('PATCH', '/yo', { nombre: "José O'Neill" })).estado, 200);
});

test('una temporada no puede acabar antes de empezar', async () => {
  const { pedir } = crearEntorno();
  const mala = await pedir('POST', '/temporadas', { nombre: 'T', inicio: '2026-05-01', fin: '2026-04-01' });
  assert.equal(mala.estado, 400);
  const abierta = await pedir('POST', '/temporadas', { nombre: 'T', inicio: '2026-05-01' });
  assert.equal(abierta.estado, 201);
});

test('un alta directa contra Cognito con un usuario o un nombre raros no se confirma', async () => {
  const pedirAlta = async (userName, name, triggerSource = 'PreSignUp_SignUp') => {
    const evento = { triggerSource, userName, request: { userAttributes: name ? { name } : {} }, response: {} };
    return (await alta(evento)).response.autoConfirmUser;
  };
  assert.equal(await pedirAlta('ana.lopez-1', 'Ana López'), true);
  assert.equal(await pedirAlta('google_1234567890123456789012', 'Ana', 'PreSignUp_ExternalProvider'), true);
  for (const malo of ['<script>', 'ab', 'x'.repeat(21), 'ana\u202Eluis']) assert.equal(await pedirAlta(malo), false);
  assert.equal(await pedirAlta('ana', '<b>Ana</b>'), false);
  assert.equal(await pedirAlta('ana', 'x'.repeat(61)), false);
});

test('el nombre que llega en el token no se guarda si lleva codigo', async () => {
  const { pedir } = crearEntorno();
  const malo = await pedir('GET', '/yo', undefined, { extraClaims: { name: '<img src=x>' } });
  assert.equal(malo.datos.nombre, 'ana');
  const bueno = await pedir('GET', '/yo', undefined, { ...luis, extraClaims: { name: ' Luis Gil ' } });
  assert.equal(bueno.datos.nombre, 'Luis Gil');
});

test('los datos que la base no puede guardar se rechazan con 400 y no con un error interno', async () => {
  const { pedir } = crearEntorno();
  const hondo = '['.repeat(9000) + ']'.repeat(9000);
  assert.equal((await pedir('PUT', '/ajustes', '{"a":' + hondo + '}')).estado, 400);
  assert.equal((await pedir('PUT', '/ajustes', { a: 1e-200 })).estado, 400);
  assert.equal((await pedir('PUT', '/ajustes', '{"__proto__":{"admin":true}}')).estado, 400);
  assert.equal((await pedir('PUT', '/ajustes', { a: { b: [0, 1.5, 'x', null, true] } })).estado, 200);
  assert.equal((await pedir('POST', '/parcelas', { ...parcela, metros: 1e-200 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { ...parcela, metros: 0 })).estado, 201);
  falla(() => validarConfig({ precioAgua: 1e-200 }), 400);
});

test('los ids que JavaScript usa por dentro no valen', async () => {
  const { pedir } = crearEntorno();
  for (const id of ['__proto__', 'constructor', 'prototype'])
    assert.equal((await pedir('PUT', '/parcelas/' + id, parcela)).estado, 400);
  assert.equal((await pedir('PATCH', '/usuarios/' + 'x'.repeat(3000), { rol: 'admin' }, jefe)).estado, 400);
});

test('un token del mismo segundo en que se quita el rol ya no es de administrador', async () => {
  const { pedir } = crearEntorno();
  const otro = { sub: 'otro', usuario: 'otro', grupos: ['admin'] };
  await pedir('GET', '/yo', undefined, otro);
  assert.equal((await pedir('PATCH', '/usuarios/otro', { rol: 'usuario' }, jefe)).estado, 200);
  const iat = String(Date.parse('2026-12-01T10:00:00.000Z') / 1000);
  assert.equal((await pedir('GET', '/usuarios', undefined, { ...otro, extraClaims: { iat } })).estado, 403);
});
