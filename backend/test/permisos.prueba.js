import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { crearEntorno } from './ayuda.js';
import { crearAlmacenDynamo } from '../src/almacen-dynamo.js';
import { validarPerfil } from '../src/validar.js';

const AHORA = Date.parse('2026-12-01T10:00:00.000Z') / 1000;
const ana = { sub: 'ana', usuario: 'ana' };
const luis = { sub: 'luis', usuario: 'luis' };
const jefe = { sub: 'jefe', usuario: 'jefe', grupos: '[admin]' };

async function conMiembro() {
  let n = 0;
  const entorno = crearEntorno({ nuevoCodigo: () => ['ABCD2345', 'WXYZ6789'][n++ % 2] });
  await entorno.pedir('POST', '/compartir/invitacion', undefined, ana);
  await entorno.pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis);
  return entorno;
}

test('al que sacan del huerto no le vale el mismo codigo para volver', async () => {
  const { pedir } = await conMiembro();
  assert.equal((await pedir('DELETE', '/compartir/miembros/luis', undefined, ana)).estado, 204);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 404);
  assert.equal((await pedir('GET', '/compartir', undefined, ana)).datos.invitacion, null);
  await pedir('POST', '/compartir/invitacion', undefined, ana);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'WXYZ6789' }, luis)).estado, 201);
});

test('si un miembro sale por su cuenta el codigo del dueño sigue valiendo', async () => {
  const { pedir } = await conMiembro();
  await pedir('DELETE', '/compartir/huertos/ana', undefined, luis);
  assert.equal((await pedir('POST', '/compartir/unirse', { codigo: 'ABCD2345' }, luis)).estado, 201);
});

test('un miembro no recibe los sensores ni las valvulas del dueño', async () => {
  const { pedir } = await conMiembro();
  const parcela = {
    id: 'p1',
    nombre: 'Bancal',
    sensor: 'sensor123',
    valvula: 'valvula123',
    humedadMin: 30,
    riegoMinutos: 10,
    riegoAuto: 'si',
  };
  await pedir('POST', '/parcelas', parcela, ana);
  const limpia = [{ id: 'p1', nombre: 'Bancal' }];
  assert.deepEqual((await pedir('GET', '/yo/datos?huerto=ana', undefined, luis)).datos.parcelas, limpia);
  assert.deepEqual((await pedir('GET', '/parcelas?huerto=ana', undefined, luis)).datos, limpia);
  assert.deepEqual((await pedir('GET', '/parcelas', undefined, ana)).datos, [parcela]);
});

test('un token de antes de quitar el rol ya no sirve para mandar', async () => {
  const { pedir } = crearEntorno();
  const antes = { ...jefe, extraClaims: { iat: String(AHORA) } };
  const eraAdmin = { ...luis, grupos: '[admin]', extraClaims: { iat: String(AHORA - 60) } };
  assert.equal((await pedir('GET', '/usuarios', undefined, eraAdmin)).estado, 200);
  assert.equal((await pedir('PATCH', '/usuarios/luis', { rol: 'usuario' }, antes)).estado, 200);
  assert.equal((await pedir('GET', '/usuarios', undefined, eraAdmin)).estado, 403);
  assert.equal((await pedir('GET', '/yo', undefined, eraAdmin)).datos.rol, 'usuario');
  const nuevo = { ...eraAdmin, extraClaims: { iat: String(AHORA + 60) } };
  assert.equal((await pedir('GET', '/usuarios', undefined, nuevo)).estado, 200);
});

test('al que hacen admin le vale desde el momento', async () => {
  const { pedir } = crearEntorno();
  const viejo = { ...luis, extraClaims: { iat: AHORA - 60 } };
  await pedir('GET', '/yo', undefined, viejo);
  assert.equal((await pedir('GET', '/usuarios', undefined, viejo)).estado, 403);
  await pedir('PATCH', '/usuarios/luis', { rol: 'admin' }, jefe);
  assert.equal((await pedir('GET', '/usuarios', undefined, viejo)).estado, 200);
});

test('una cuenta borrada no vuelve a nacer con un token viejo', async () => {
  const { pedir, almacen } = crearEntorno();
  await pedir('POST', '/parcelas', { nombre: 'Bancal' }, ana);
  assert.equal((await pedir('DELETE', '/yo', undefined, ana)).estado, 204);
  assert.equal((await pedir('GET', '/yo', undefined, ana)).estado, 401);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'Otra' }, ana)).estado, 401);
  assert.deepEqual(await almacen.leerTodo('U#ana'), []);
  await pedir('GET', '/yo', undefined, luis);
  assert.equal((await pedir('DELETE', '/usuarios/luis', undefined, jefe)).estado, 204);
  assert.equal((await pedir('GET', '/yo', undefined, luis)).estado, 401);
});

test('si falla el borrado en Cognito no se pierde nada y se puede repetir', async () => {
  let falla = true;
  const cuentas = {
    async borrar() {
      if (falla) throw new Error('Cognito caido');
    },
  };
  const { pedir } = crearEntorno({ cuentas });
  await pedir('POST', '/parcelas', { nombre: 'Bancal' }, ana);
  assert.equal((await pedir('DELETE', '/yo', undefined, ana)).estado, 500);
  assert.equal((await pedir('GET', '/parcelas', undefined, ana)).datos.length, 1);
  falla = false;
  assert.equal((await pedir('DELETE', '/yo', undefined, ana)).estado, 204);
});

test('importar guarda lo nuevo antes de quitar lo viejo', async () => {
  const { pedir, almacen } = crearEntorno();
  await pedir('POST', '/parcelas', { id: 'vieja', nombre: 'Vieja' }, ana);
  await pedir('POST', '/parcelas', { id: 'igual', nombre: 'Igual' }, ana);
  const escribirVarios = almacen.escribirVarios;
  almacen.escribirVarios = async () => {
    throw new Error('corte');
  };
  const nuevas = {
    parcelas: [
      { id: 'igual', nombre: 'Cambiada' },
      { id: 'nueva', nombre: 'Nueva' },
    ],
  };
  assert.equal((await pedir('POST', '/importar', nuevas, ana)).estado, 500);
  assert.equal((await pedir('GET', '/parcelas', undefined, ana)).datos.length, 2);
  almacen.escribirVarios = escribirVarios;
  assert.equal((await pedir('POST', '/importar', nuevas, ana)).estado, 200);
  const nombres = (await pedir('GET', '/parcelas', undefined, ana)).datos.map((p) => p.nombre).sort();
  assert.deepEqual(nombres, ['Cambiada', 'Nueva']);
});

test('la pagina de borrar cuenta solo deja ejecutar su propio codigo', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/borrar-cuenta', undefined, { sub: null });
  const csp = r.cabeceras['content-security-policy'];
  const entre = (texto, abre, cierra) => texto.slice(texto.indexOf(abre) + abre.length, texto.lastIndexOf(cierra));
  const codigo = entre(r.html, '<script>', '</script>');
  const estilo = entre(r.html, '<style>', '</style>');
  const huella = (texto) => "'sha256-" + createHash('sha256').update(texto).digest('base64') + "'";
  assert.ok(csp.includes('script-src ' + huella(codigo) + ';'));
  assert.ok(csp.includes('style-src ' + huella(estilo) + ';'));
  assert.ok(!csp.includes('unsafe-inline'));
});

test('las filas que caducan llevan la fecha en segundos para el TTL', async () => {
  const puestas = [];
  const almacen = crearAlmacenDynamo({ tabla: 'T', enviar: async (nombre, x) => (puestas.push(x.Item), {}) });
  await almacen.escribir('INV#A', 'INV', { dueno: 'ana' }, 1796119200);
  await almacen.escribir('U#ana', 'PERFIL', { nombre: 'Ana' });
  assert.equal(puestas[0].expira, 1796119200);
  assert.equal('expira' in puestas[1], false);
});

test('la aceptacion legal solo guarda una version y una fecha de verdad', () => {
  const fecha = '2026-12-17T09:00:00.000Z';
  assert.ok(validarPerfil({ legal: { version: '2026-12-17.2', fecha } }));
  assert.throws(() => validarPerfil({ legal: { version: '<b>', fecha } }));
  assert.throws(() => validarPerfil({ legal: { version: '2026-12-17', fecha: 'ayer' } }));
});
