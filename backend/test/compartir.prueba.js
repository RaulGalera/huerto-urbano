import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';
import { limpiarCodigo, MAX_FALLOS_DIA, nuevoCodigo } from '../src/compartir.js';

const PNG =
  'data:image/png;base64,' +
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]),
    Buffer.from('IEND'),
    Buffer.from([0xae, 0x42, 0x60, 0x82]),
  ]).toString('base64');

const ana = { sub: 'ana', usuario: 'ana' };
const luis = { sub: 'luis', usuario: 'luis' };
const eva = { sub: 'eva', usuario: 'eva' };
const parcela = { id: 'p1', nombre: 'Bancal comunitario', fotos: ['f1'] };
const temporada = { id: 't1', nombre: 'Primavera', inicio: '2026-03-01' };

async function preparar() {
  let n = 0;
  const entorno = crearEntorno({ nuevoCodigo: () => ['ABCD2345', 'WXYZ6789'][n++ % 2] });
  const { pedir } = entorno;
  await pedir('PATCH', '/yo', { nombre: 'Ana' }, ana);
  await pedir('PATCH', '/yo', { nombre: 'Luis' }, luis);
  await pedir('PUT', '/fotos/f1', { datos: PNG }, ana);
  await pedir('PUT', '/fotos/f9', { datos: PNG }, ana);
  await pedir('POST', '/parcelas', parcela, ana);
  await pedir('POST', '/temporadas', temporada, ana);
  const inv = await pedir('POST', '/compartir/invitacion', undefined, ana);
  return { ...entorno, inv };
}

test('el codigo de invitacion tiene 8 letras faciles de leer', () => {
  const codigo = nuevoCodigo();
  assert.match(codigo, /^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal(limpiarCodigo(' abcd-2345 '), 'ABCD2345');
  assert.throws(() => limpiarCodigo('ABCD234O'));
  assert.throws(() => limpiarCodigo('<script>'));
  assert.throws(() => limpiarCodigo(12345678));
});

test('crear invitacion, unirse y ver el huerto de otra persona', async () => {
  const { pedir, inv } = await preparar();
  assert.equal(inv.estado, 201);
  assert.equal(inv.datos.codigo, 'ABCD2345');
  assert.equal(inv.datos.caduca, '2026-12-08T10:00:00.000Z');
  const u = await pedir('POST', '/compartir/unirse', { codigo: 'abcd 2345' }, luis);
  assert.equal(u.estado, 201);
  assert.deepEqual(u.datos, { id: 'ana', nombre: 'Ana', desde: '2026-12-01T10:00:00.000Z' });
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 200);
  const mio = await pedir('GET', '/compartir', undefined, ana);
  assert.deepEqual(mio.datos.miembros, [{ id: 'luis', nombre: 'Luis', desde: '2026-12-01T10:00:00.000Z' }]);
  assert.equal(mio.datos.invitacion.codigo, 'ABCD2345');
  const suyo = await pedir('GET', '/compartir', undefined, luis);
  assert.equal(suyo.datos.huertos[0].nombre, 'Ana');
  assert.equal(suyo.datos.invitacion, null);
  const datos = await pedir('GET', '/yo/datos?huerto=ana', undefined, luis);
  assert.equal(datos.estado, 200);
  assert.equal(datos.datos.parcelas[0].nombre, 'Bancal comunitario');
  assert.equal(datos.datos.perfil, null);
  assert.deepEqual(datos.datos.ajustes, {});
});

test('un miembro apunta riegos, siembras, cosechas y plagas pero no toca parcelas ni temporadas', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  const q = '?huerto=ana';
  assert.equal((await pedir('PUT', '/riegos/r1' + q, { parcelaId: 'p1', fecha: '2026-12-01' }, luis)).estado, 200);
  const s = { parcelaId: 'p1', temporadaId: 't1', cultivo: 'Tomate', fecha: '2026-12-01' };
  assert.equal((await pedir('PUT', '/siembras/s1' + q, s, luis)).estado, 200);
  assert.equal(
    (await pedir('PUT', '/cosechas/c1' + q, { siembraId: 's1', fecha: '2026-12-01', kilos: 2 }, luis)).estado,
    200,
  );
  const plaga = { parcelaId: 'p1', fecha: '2026-12-01', problema: 'Pulgón' };
  assert.equal((await pedir('PUT', '/plagas/x1' + q, plaga, luis)).estado, 200);
  assert.equal((await pedir('GET', '/riegos', undefined, ana)).datos.length, 1);
  assert.equal((await pedir('GET', '/riegos', undefined, luis)).datos.length, 0);
  assert.equal((await pedir('PUT', '/parcelas/p1' + q, { nombre: 'Mía' }, luis)).estado, 403);
  assert.equal((await pedir('DELETE', '/parcelas/p1' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('POST', '/temporadas' + q, temporada, luis)).estado, 403);
  assert.equal((await pedir('GET', '/parcelas' + q, undefined, luis)).datos.length, 1);
  assert.equal((await pedir('PUT', '/riegos/r2' + q, { parcelaId: 'nada', fecha: '2026-12-01' }, luis)).estado, 409);
  assert.equal(
    (await pedir('PUT', '/riegos/r3' + q, { parcelaId: 'p1', fecha: '2026-12-01', notas: '<b>' }, luis)).estado,
    400,
  );
  assert.equal((await pedir('DELETE', '/siembras/s1' + q, undefined, luis)).estado, 204);
  assert.equal((await pedir('GET', '/cosechas', undefined, ana)).datos.length, 0);
});

test('en un huerto compartido no se puede tocar lo personal del dueño', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  const q = '?huerto=ana';
  assert.equal((await pedir('GET', '/yo' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('PUT', '/ajustes' + q, {}, luis)).estado, 403);
  assert.equal((await pedir('POST', '/importar' + q, {}, luis)).estado, 403);
  assert.equal((await pedir('GET', '/compartir' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('GET', '/iot' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('PUT', '/fotos/f2' + q, { datos: PNG }, luis)).estado, 403);
  assert.equal((await pedir('GET', '/fotos/f1' + q, undefined, luis)).estado, 200);
  assert.equal((await pedir('GET', '/fotos/f9' + q, undefined, luis)).estado, 404);
  assert.equal((await pedir('GET', '/fotos/f1?huerto=a<b', undefined, luis)).estado, 400);
});

test('las semillas son privadas y no salen en el huerto compartido', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  const q = '?huerto=ana';
  const semilla = { cultivo: 'Tomate', variedad: 'Raf', cantidad: 30, caducidad: '2028-01-01' };
  assert.equal((await pedir('PUT', '/semillas/e1', semilla, ana)).estado, 200);
  assert.deepEqual((await pedir('GET', '/yo/datos' + q, undefined, luis)).datos.semillas, []);
  assert.equal((await pedir('GET', '/semillas' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('PUT', '/semillas/e2' + q, semilla, luis)).estado, 403);
  assert.equal((await pedir('DELETE', '/semillas/e1' + q, undefined, luis)).estado, 403);
  assert.equal((await pedir('GET', '/yo/datos', undefined, ana)).datos.semillas.length, 1);
});

test('sin ser miembro no se entra en el huerto de otro', async () => {
  const { pedir } = await preparar();
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, eva)).estado, 403);
  assert.equal(
    (await pedir('PUT', '/riegos/r1?huerto=ana', { parcelaId: 'p1', fecha: '2026-12-01' }, eva)).estado,
    403,
  );
  assert.equal((await pedir('GET', '/yo/datos?huerto=eva', undefined, eva)).estado, 200);
});

test('codigos malos, caducados, propios y demasiados intentos', async () => {
  const { pedir, deps } = await preparar();
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, ana)).estado, 409);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: '<script>' }, luis)).estado, 400);
  assert.equal((await pedir('POST', '/compartir/unirse', {}, luis)).estado, 400);
  deps.ahora = () => '2026-12-09T10:00:00.000Z';
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 404);
  assert.equal((await pedir('GET', '/compartir', undefined, ana)).datos.invitacion, null);
  for (let i = 1; i < MAX_FALLOS_DIA; i++) await pedir('POST', '/compartir/unirse', { codigo: 'ZZZZ2222' }, luis);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ZZZZ2222' }, luis)).estado, 429);
  deps.ahora = () => '2026-12-10T10:00:00.000Z';
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ZZZZ2222' }, luis)).estado, 404);
});

test('cambiar o quitar la invitacion invalida el codigo anterior', async () => {
  const { pedir } = await preparar();
  const nueva = await pedir('POST', '/compartir/invitacion', undefined, ana);
  assert.equal(nueva.datos.codigo, 'WXYZ6789');
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 404);
  assert.equal((await pedir('DELETE', '/compartir/invitacion', undefined, ana)).estado, 204);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'WXYZ6789' }, luis)).estado, 404);
});

test('el dueño expulsa y el miembro puede salir', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, eva);
  assert.equal((await pedir('DELETE', '/compartir/miembros/luis', undefined, ana)).estado, 204);
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).estado, 403);
  assert.deepEqual((await pedir('GET', '/compartir', undefined, luis)).datos.huertos, []);
  assert.equal((await pedir('DELETE', '/compartir/huertos/ana', undefined, eva)).estado, 204);
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, eva)).estado, 403);
  assert.deepEqual((await pedir('GET', '/compartir', undefined, ana)).datos.miembros, []);
  assert.equal((await pedir('DELETE', '/compartir/miembros/a<b', undefined, ana)).estado, 400);
});

test('borrar la cuenta quita el huerto compartido a los demas', async () => {
  const { pedir, almacen } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  assert.equal((await pedir('DELETE', '/yo', undefined, ana)).estado, 204);
  assert.deepEqual((await pedir('GET', '/compartir', undefined, luis)).datos.huertos, []);
  assert.equal(await almacen.leer('INV#ABCD2345', 'INV'), null);
  await pedir('POST', '/compartir/invitacion', undefined, eva);
  await pedir('POST', '/compartir/unirse', { codigo: 'WXYZ6789' }, luis);
  assert.equal((await pedir('DELETE', '/yo', undefined, luis)).estado, 204);
  assert.deepEqual((await pedir('GET', '/compartir', undefined, eva)).datos.miembros, []);
});

test('importar no borra los miembros del huerto', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  assert.equal((await pedir('POST', '/importar', { parcelas: [] }, ana)).estado, 200);
  assert.equal((await pedir('GET', '/compartir', undefined, ana)).datos.miembros.length, 1);
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).datos.parcelas.length, 0);
});

test('si una baja se queda a medias, con un codigo nuevo se vuelve a entrar', async () => {
  const { pedir, almacen } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  await almacen.borrar('U#ana', 'MIEMBRO#luis');
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).estado, 403);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 201);
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).estado, 200);
});

test('al cambiar de nombre lo ven quienes comparten huerto contigo', async () => {
  const { pedir } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  await pedir('PATCH', '/yo', { nombre: 'Ana María' }, ana);
  await pedir('PATCH', '/yo', { nombre: 'Luis G.' }, luis);
  const deLuis = (await pedir('GET', '/compartir', undefined, luis)).datos;
  const deAna = (await pedir('GET', '/compartir', undefined, ana)).datos;
  assert.deepEqual(deLuis.huertos, [{ id: 'ana', nombre: 'Ana María', desde: '2026-12-01T10:00:00.000Z' }]);
  assert.deepEqual(deAna.miembros, [{ id: 'luis', nombre: 'Luis G.', desde: '2026-12-01T10:00:00.000Z' }]);
});

test('cambiar de nombre no devuelve el acceso a quien ya no esta', async () => {
  const { pedir, almacen } = await preparar();
  await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  await almacen.borrar('U#ana', 'MIEMBRO#luis');
  await pedir('PATCH', '/yo', { nombre: 'Luis G.' }, luis);
  assert.equal((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).estado, 403);
});
