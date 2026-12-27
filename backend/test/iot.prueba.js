import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEntorno } from './ayuda.js';
import { cifrar, descifrar } from '../src/cifrado.js';
import { firmar, lecturaDe, valvulaDe } from '../src/tuya.js';
import { crearHandler } from '../src/sensores.js';

const CLAVE = 'a'.repeat(64);

function reloj(inicio) {
  let t = Date.parse(inicio);
  return {
    ahora: () => new Date(t).toISOString(),
    avanzar: (min) => (t += min * 60000),
  };
}

function tuyaFalsa({ humedad = 22, tieneCuentaAtras = true } = {}) {
  const llamadas = [];
  const valvula = { abierta: false };
  const fallo = { alAbrir: false };
  async function pedir(url, opciones) {
    const ruta = new URL(url).pathname;
    llamadas.push({ url, ruta, opciones });
    let result;
    if (ruta === '/v1.0/token') result = { access_token: 'tok', expire_time: 7200 };
    else if (ruta === '/v1.0/devices/sen1/status')
      result = [
        { code: 'humidity', value: humedad },
        { code: 'temp_current', value: 215 },
        { code: 'battery_percentage', value: 80 },
      ];
    else if (ruta === '/v1.0/devices/val1/status')
      result = [{ code: 'switch_1', value: valvula.abierta }].concat(
        tieneCuentaAtras ? [{ code: 'countdown_1', value: 0 }] : [],
      );
    else if (ruta === '/v1.0/devices/val1/commands') {
      const { commands } = JSON.parse(opciones.body);
      valvula.abierta = commands[0].value;
      result = true;
      if (fallo.alAbrir && valvula.abierta) return { ok: false, status: 504, json: async () => null };
    } else return { ok: false, status: 404, json: async () => ({ success: false, msg: 'no' }) };
    return { ok: true, status: 200, json: async () => ({ success: true, result }) };
  }
  return { pedir, llamadas, valvula, fallo };
}

const parcela = { id: 'p1', nombre: 'Bancal', sensor: 'sen1', valvula: 'val1', riegoMinutos: 15 };

test('cifra y descifra el secreto sin guardarlo en claro', () => {
  const c = cifrar('secreto123', CLAVE);
  assert.ok(!c.includes('secreto123'));
  assert.equal(descifrar(c, CLAVE), 'secreto123');
  assert.throws(() => descifrar(c, 'b'.repeat(64)));
});

test('firma como pide Tuya', () => {
  const f = firmar({ id: 'abc', secreto: 'xyz', t: '1', nonce: 'n', metodo: 'GET', ruta: '/v1.0/token?grant_type=1' });
  assert.match(f, /^[0-9A-F]{64}$/);
  assert.notEqual(f, firmar({ id: 'abc', secreto: 'xyz', token: 'tok', t: '1', nonce: 'n', metodo: 'GET', ruta: '/' }));
});

test('entiende los codigos de los sensores y las valvulas', () => {
  assert.deepEqual(
    lecturaDe([
      { code: 'humidity', value: 41 },
      { code: 'temp_current', value: 235 },
    ]),
    { humedad: 41, temperatura: 23.5 },
  );
  assert.deepEqual(lecturaDe([{ code: 'va_humidity', value: 555 }]), { humedad: 55.5 });
  assert.deepEqual(valvulaDe([{ code: 'switch', value: true }]), {
    codigo: 'switch',
    abierta: true,
    cuentaAtras: null,
  });
});

test('sin conectar no hay modo y no se puede leer', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('GET', '/iot');
  assert.equal(r.estado, 200);
  assert.equal(r.datos.modo, null);
  assert.equal(r.datos.tuyaDisponible, false);
  assert.equal((await pedir('POST', '/iot/leer')).estado, 409);
});

test('sin clave en el servidor no se puede conectar con Tuya, pero si en demo', async () => {
  const { pedir } = crearEntorno();
  const r = await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  assert.equal(r.estado, 503);
  assert.equal((await pedir('PUT', '/iot', { modo: 'demo' })).datos.modo, 'demo');
});

test('conectar con Tuya guarda el secreto cifrado y nunca lo devuelve', async () => {
  const t = tuyaFalsa();
  const { pedir, almacen } = crearEntorno({ claveIot: CLAVE, pedir: t.pedir });
  assert.equal((await pedir('PUT', '/iot', { modo: 'tuya', region: 'xx', accessId: 'abcdef12' })).estado, 400);
  assert.equal(
    (await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abc def', accessSecret: 'x' })).estado,
    400,
  );
  const r = await pedir('PUT', '/iot', {
    modo: 'tuya',
    region: 'eu',
    accessId: 'abcdef123456',
    accessSecret: 'MiSecretoTuya99',
  });
  assert.equal(r.estado, 200);
  assert.equal(r.datos.accessId, 'abcd…56');
  assert.ok(!JSON.stringify(r.datos).includes('MiSecretoTuya99'));
  const guardado = await almacen.leer('U#ana', 'IOT');
  assert.ok(!JSON.stringify(guardado).includes('MiSecretoTuya99'));
  assert.equal(t.llamadas[0].url, 'https://openapi.tuyaeu.com/v1.0/token?grant_type=1');
  assert.equal(t.llamadas[0].opciones.headers.client_id, 'abcdef123456');
  assert.ok(!JSON.stringify((await pedir('GET', '/iot')).datos).includes('MiSecretoTuya99'));
});

test('si Tuya rechaza las credenciales no se guarda nada', async () => {
  const pedirMal = async () => ({ ok: true, status: 200, json: async () => ({ success: false, msg: 'sign invalid' }) });
  const { pedir, almacen } = crearEntorno({ claveIot: CLAVE, pedir: pedirMal });
  const r = await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  assert.equal(r.estado, 502);
  assert.match(r.datos.error, /sign invalid/);
  assert.equal(await almacen.leer('U#ana', 'IOT'), null);
});

test('lee los sensores de cada parcela, riega y cierra la valvula', async () => {
  const t = tuyaFalsa();
  const { pedir } = crearEntorno({ claveIot: CLAVE, pedir: t.pedir });
  await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  assert.equal((await pedir('POST', '/parcelas', parcela)).estado, 201);
  await pedir('POST', '/parcelas', { id: 'p2', nombre: 'Sin nada' });
  const l = await pedir('POST', '/iot/leer');
  assert.equal(l.estado, 200);
  assert.deepEqual(Object.keys(l.datos.lecturas), ['p1']);
  assert.equal(l.datos.lecturas.p1.humedad, 22);
  assert.equal(l.datos.lecturas.p1.temperatura, 21.5);
  assert.equal(l.datos.lecturas.p1.valvula, 'cerrada');
  const r = await pedir('POST', '/iot/regar/p1', { minutos: 5 });
  assert.equal(r.estado, 200);
  assert.equal(r.datos.riego.minutos, 5);
  assert.equal(r.datos.riego.metodo, 'Manguera');
  assert.equal(t.valvula.abierta, true);
  const ordenes = JSON.parse(t.llamadas.find((x) => x.ruta.endsWith('/commands')).opciones.body).commands;
  assert.deepEqual(ordenes, [
    { code: 'switch_1', value: true },
    { code: 'countdown_1', value: 300 },
  ]);
  const riegos = (await pedir('GET', '/riegos')).datos;
  assert.equal(riegos.length, 1);
  assert.equal((await pedir('POST', '/iot/regar/p1', { minutos: 500 })).estado, 400);
  assert.equal((await pedir('POST', '/iot/regar/p2')).estado, 409);
  assert.equal((await pedir('POST', '/iot/regar/nada')).estado, 404);
  assert.equal((await pedir('POST', '/iot/cerrar/p1')).estado, 204);
  assert.equal(t.valvula.abierta, false);
});

test('valida los campos de dispositivos de la parcela', async () => {
  const { pedir } = crearEntorno();
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', sensor: 'no vale!' })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', humedadMin: 120 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', riegoMinutos: 0 })).estado, 400);
  assert.equal((await pedir('POST', '/parcelas', { nombre: 'A', riegoAuto: 'quizas' })).estado, 400);
});

test('importar datos no borra la conexion de sensores', async () => {
  const { pedir, almacen } = crearEntorno();
  await pedir('PUT', '/iot', { modo: 'demo' });
  await pedir('POST', '/importar', { parcelas: [] });
  assert.ok(await almacen.leer('U#ana', 'IOT'));
});

test('desconectar borra la conexion y las lecturas', async () => {
  const { pedir, almacen } = crearEntorno();
  await pedir('PUT', '/iot', { modo: 'demo' });
  await pedir('POST', '/parcelas', parcela);
  await pedir('POST', '/iot/leer');
  assert.equal((await pedir('DELETE', '/iot')).estado, 204);
  assert.equal(await almacen.leer('U#ana', 'IOT'), null);
  assert.equal(await almacen.leer('U#ana', 'LECTURAS'), null);
});

test('el modo demo simula humedad que baja y sube al regar', async () => {
  const r = reloj('2026-12-01T10:00:00.000Z');
  const { pedir } = crearEntorno({ ahora: r.ahora });
  await pedir('PUT', '/iot', { modo: 'demo' });
  await pedir('POST', '/parcelas', parcela);
  const antes = (await pedir('POST', '/iot/leer')).datos.lecturas.p1;
  assert.ok(antes.humedad < 40);
  assert.equal(typeof antes.temperatura, 'number');
  await pedir('POST', '/iot/regar/p1', { minutos: 10 });
  r.avanzar(5);
  const despues = (await pedir('POST', '/iot/leer')).datos.lecturas.p1;
  assert.ok(despues.humedad > 70);
  assert.equal(despues.valvula, 'abierta');
  assert.equal(despues.historial.length, 2);
});

test('la tarea programada riega sola si la tierra esta seca y cierra al terminar', async () => {
  const r = reloj('2026-12-01T10:00:00.000Z');
  const t = tuyaFalsa({ humedad: 18, tieneCuentaAtras: false });
  const entorno = crearEntorno({ claveIot: CLAVE, pedir: t.pedir, ahora: r.ahora });
  const { pedir, deps } = entorno;
  await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  await pedir('POST', '/parcelas', { ...parcela, humedadMin: 25, riegoAuto: 'si', riegoMinutos: 10 });
  await pedir('PUT', '/iot', { modo: 'demo' }, { sub: 'luis', usuario: 'luis' });
  const tarea = crearHandler({ ...deps, registrar: () => {} });
  const primera = await tarea();
  assert.deepEqual(primera, { usuarios: 2, fallos: 0, regadas: 1 });
  assert.equal(t.valvula.abierta, true);
  r.avanzar(5);
  assert.equal((await tarea()).regadas, 0);
  assert.equal(t.valvula.abierta, true);
  r.avanzar(10);
  await tarea();
  assert.equal(t.valvula.abierta, false);
  r.avanzar(60);
  assert.equal((await tarea()).regadas, 0);
  r.avanzar(180);
  assert.equal((await tarea()).regadas, 1);
  const riegos = (await pedir('GET', '/riegos')).datos;
  assert.equal(riegos.length, 2);
  assert.match(riegos[0].notas, /automático/);
});

test('la tarea programada no riega si no esta activado el riego automatico', async () => {
  const t = tuyaFalsa({ humedad: 10 });
  const { pedir, deps } = crearEntorno({ claveIot: CLAVE, pedir: t.pedir });
  await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  await pedir('POST', '/parcelas', parcela);
  assert.equal((await crearHandler(deps)()).regadas, 0);
  assert.equal(t.valvula.abierta, false);
});

async function conValvulaSinReloj(extra = {}) {
  const r = reloj('2026-12-01T10:00:00.000Z');
  const t = tuyaFalsa({ humedad: 50, tieneCuentaAtras: false });
  const entorno = crearEntorno({ claveIot: CLAVE, pedir: t.pedir, ahora: r.ahora });
  await entorno.pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  await entorno.pedir('POST', '/parcelas', { ...parcela, ...extra });
  return { ...entorno, r, t, tarea: crearHandler({ ...entorno.deps, registrar: () => {} }) };
}

test('si se corta al apuntar el riego, la valvula se cierra igual', async () => {
  const { pedir, almacen, r, t, tarea } = await conValvulaSinReloj();
  const escribir = almacen.escribir;
  almacen.escribir = async (pk, sk, ...resto) => {
    if (sk.startsWith('riegos#')) throw new Error('corte');
    return escribir.call(almacen, pk, sk, ...resto);
  };
  assert.equal((await pedir('POST', '/iot/regar/p1', { minutos: 5 })).estado, 500);
  assert.equal(t.valvula.abierta, true);
  r.avanzar(6);
  await tarea();
  assert.equal(t.valvula.abierta, false);
});

test('si Tuya no contesta al abrir, se manda cerrar en la siguiente vuelta', async () => {
  const { pedir, t, tarea, r } = await conValvulaSinReloj();
  t.fallo.alAbrir = true;
  assert.equal((await pedir('POST', '/iot/regar/p1', { minutos: 60 })).estado, 502);
  assert.equal(t.valvula.abierta, true);
  r.avanzar(1);
  await tarea();
  assert.equal(t.valvula.abierta, false);
  assert.deepEqual((await pedir('GET', '/riegos')).datos, []);
});

test('borrar la parcela con la valvula abierta la cierra', async () => {
  const { pedir, t, tarea, almacen } = await conValvulaSinReloj();
  await pedir('POST', '/iot/regar/p1', { minutos: 60 });
  await pedir('DELETE', '/parcelas/p1');
  await tarea();
  assert.equal(t.valvula.abierta, false);
  assert.deepEqual((await almacen.leer('U#ana', 'IOT')).abiertas, {});
});

test('desconectar los sensores cierra antes lo que estuviera abierto', async () => {
  const { pedir, t } = await conValvulaSinReloj();
  await pedir('POST', '/iot/regar/p1', { minutos: 60 });
  assert.equal((await pedir('DELETE', '/iot')).estado, 204);
  assert.equal(t.valvula.abierta, false);
});

test('borrar la cuenta tambien cierra las valvulas', async () => {
  const { pedir, t } = await conValvulaSinReloj();
  await pedir('POST', '/iot/regar/p1', { minutos: 60 });
  assert.equal((await pedir('DELETE', '/yo')).estado, 204);
  assert.equal(t.valvula.abierta, false);
});

test('no se acepta un secreto cifrado con la marca de comprobacion recortada', () => {
  const [iv, marca, datos] = cifrar('secreto123', CLAVE).split('.');
  const corta = Buffer.from(marca, 'base64').subarray(0, 4).toString('base64');
  assert.throws(() => descifrar([iv, corta, datos].join('.'), CLAVE), /authentication tag/i);
});

test('un usuario con sensores que no responden no deja a los demas sin cerrar la valvula', async () => {
  const { pedir, r, t, deps } = await conValvulaSinReloj();
  await pedir('POST', '/iot/regar/p1', { minutos: 5 });
  const filas = await deps.almacen.leerConSk('IOT');
  deps.almacen.leerConSk = async () => [{ pk: 'U#lento' }, ...filas];
  const leer = deps.almacen.leer;
  let soltar;
  deps.almacen.leer = (pk, sk) => (pk === 'U#lento' ? new Promise((ok) => (soltar = ok)) : leer(pk, sk));
  r.avanzar(10);
  const fin = crearHandler({ ...deps, registrar: () => {} })();
  await new Promise((ok) => setTimeout(ok, 50));
  assert.equal(t.valvula.abierta, false);
  soltar(null);
  assert.equal((await fin).fallos, 1);
});

test('la tarea deja de leer sensores de un usuario cuando se le acaba su tiempo', async () => {
  const r = reloj('2026-12-01T10:00:00.000Z');
  let lecturas = 0;
  const lento = async (url) => {
    if (url.includes('/status')) {
      lecturas++;
      r.avanzar(0.3);
      return { ok: false, status: 504, json: async () => null };
    }
    return { ok: true, status: 200, json: async () => ({ success: true, result: { access_token: 'tok' } }) };
  };
  const { pedir, deps, almacen } = crearEntorno({ claveIot: CLAVE, pedir: lento, ahora: r.ahora });
  await pedir('PUT', '/iot', { modo: 'tuya', region: 'eu', accessId: 'abcdef12', accessSecret: 'secreto12' });
  for (let i = 0; i < 40; i++) await pedir('POST', '/parcelas', { id: 'p' + i, nombre: 'P', sensor: 's' + i });
  await crearHandler({ ...deps, registrar: () => {} })();
  assert.equal(lecturas, 2);
  assert.equal(Object.keys(await almacen.leer('U#ana', 'LECTURAS')).length, 2);
});

function alPedir(entorno, t, ruta, hacer) {
  let hecho = false;
  entorno.deps.pedir = async (url, opciones) => {
    const r = await t.pedir(url, opciones);
    if (!hecho && new URL(url).pathname === ruta) {
      hecho = true;
      await hacer();
    }
    return r;
  };
}

test('si te desconectas mientras se leen los sensores, la conexion no vuelve a aparecer', async () => {
  const entorno = await conValvulaSinReloj();
  const { almacen, t, deps, pedir } = entorno;
  alPedir(entorno, t, '/v1.0/devices/sen1/status', () => pedir('DELETE', '/iot'));
  await crearHandler({ ...deps, registrar: () => {} })();
  assert.equal(await almacen.leer('U#ana', 'IOT'), null);
  assert.equal(await almacen.leer('U#ana', 'LECTURAS'), null);
});

test('si borras la cuenta mientras se leen los sensores no queda nada tuyo', async () => {
  const entorno = await conValvulaSinReloj();
  const { almacen, t, deps, pedir } = entorno;
  alPedir(entorno, t, '/v1.0/devices/sen1/status', () => pedir('DELETE', '/yo'));
  await crearHandler({ ...deps, registrar: () => {} })();
  assert.deepEqual(await almacen.leerTodo('U#ana'), []);
});

test('si cambias de conexion mientras se leen los sensores se queda la nueva', async () => {
  const entorno = await conValvulaSinReloj();
  const { almacen, t, deps, pedir, r } = entorno;
  alPedir(entorno, t, '/v1.0/devices/sen1/status', () => {
    r.avanzar(1);
    return pedir('PUT', '/iot', { modo: 'demo' });
  });
  await crearHandler({ ...deps, registrar: () => {} })();
  assert.equal((await almacen.leer('U#ana', 'IOT')).modo, 'demo');
});

test('si te desconectas justo al abrir la valvula, se cierra y no se apunta el riego', async () => {
  const entorno = await conValvulaSinReloj();
  const { almacen, t, pedir } = entorno;
  alPedir(entorno, t, '/v1.0/devices/val1/commands', () => almacen.borrar('U#ana', 'IOT'));
  assert.equal((await pedir('POST', '/iot/regar/p1', { minutos: 60 })).estado, 409);
  assert.equal(t.valvula.abierta, false);
  assert.deepEqual((await pedir('GET', '/riegos')).datos, []);
});
