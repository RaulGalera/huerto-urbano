import { createHash, createHmac, randomUUID } from 'node:crypto';
import { Fallo } from './fallo.js';

export const REGIONES = {
  eu: 'https://openapi.tuyaeu.com',
  'eu-w': 'https://openapi-weaz.tuyaeu.com',
  us: 'https://openapi.tuyaus.com',
  'us-e': 'https://openapi-ueaz.tuyaus.com',
  cn: 'https://openapi.tuyacn.com',
  in: 'https://openapi.tuyain.com',
};

const ESPERA = 8000;

const HUMEDAD = ['humidity', 'soil_humidity', 'soil_moisture', 'humidity_value', 'va_humidity'];
const TEMPERATURA = ['temp_current', 'soil_temp', 'va_temperature', 'temperature'];
const BATERIA = ['battery_percentage', 'va_battery', 'battery'];
const INTERRUPTOR = ['switch_1', 'switch', 'valve_switch', 'switch_valve'];
const CUENTA_ATRAS = ['countdown_1', 'countdown'];

function primero(estado, codigos, tipo) {
  for (const codigo of codigos) {
    const d = estado.find((x) => x.code === codigo && typeof x.value === tipo);
    if (d) return d;
  }
  return null;
}

export function lecturaDe(estado) {
  const lista = Array.isArray(estado) ? estado : [];
  const h = primero(lista, HUMEDAD, 'number');
  const tmp = primero(lista, TEMPERATURA, 'number');
  const b = primero(lista, BATERIA, 'number');
  const lectura = {};
  if (h) lectura.humedad = h.value > 100 ? h.value / 10 : h.value;
  if (tmp) lectura.temperatura = Math.abs(tmp.value) > 60 ? tmp.value / 10 : tmp.value;
  if (b) lectura.bateria = b.value;
  return lectura;
}

export function valvulaDe(estado) {
  const lista = Array.isArray(estado) ? estado : [];
  const s = primero(lista, INTERRUPTOR, 'boolean');
  const c = primero(lista, CUENTA_ATRAS, 'number');
  return { codigo: s ? s.code : null, abierta: s ? s.value : null, cuentaAtras: c ? c.code : null };
}

function sha256(texto) {
  return createHash('sha256').update(texto).digest('hex');
}

export function firmar({ id, secreto, token = '', t, nonce, metodo, ruta, cuerpo = '' }) {
  const texto = [metodo, sha256(cuerpo), '', ruta].join('\n');
  return createHmac('sha256', secreto)
    .update(id + token + t + nonce + texto)
    .digest('hex')
    .toUpperCase();
}

export function crearTuya({ region, accessId, secreto, pedir = fetch, ahora = () => Date.now(), nonce = randomUUID }) {
  const base = REGIONES[region];
  if (!base) throw new Fallo(400, 'La región de Tuya no es válida');
  let token = null;

  async function llamar(metodo, ruta, cuerpo, conToken) {
    const t = String(ahora());
    const n = nonce();
    const texto = cuerpo === undefined ? '' : JSON.stringify(cuerpo);
    const cabeceras = {
      client_id: accessId,
      t,
      nonce: n,
      sign_method: 'HMAC-SHA256',
      sign: firmar({ id: accessId, secreto, token: conToken || '', t, nonce: n, metodo, ruta, cuerpo: texto }),
    };
    if (conToken) cabeceras.access_token = conToken;
    if (texto) cabeceras['content-type'] = 'application/json';
    let r;
    try {
      r = await pedir(base + ruta, {
        method: metodo,
        headers: cabeceras,
        body: texto || undefined,
        signal: AbortSignal.timeout(ESPERA),
      });
    } catch {
      throw new Fallo(502, 'No se ha podido conectar con Tuya');
    }
    const datos = await r.json().catch(() => null);
    if (!r.ok || !datos || datos.success !== true)
      throw new Fallo(502, 'Tuya ha respondido con un error' + (datos && datos.msg ? ': ' + datos.msg : ''));
    return datos.result;
  }

  async function sesion() {
    if (!token) {
      const r = await llamar('GET', '/v1.0/token?grant_type=1');
      token = r.access_token;
    }
    return token;
  }

  async function estado(dispositivo) {
    return llamar('GET', '/v1.0/devices/' + encodeURIComponent(dispositivo) + '/status', undefined, await sesion());
  }

  async function mandar(dispositivo, commands) {
    return llamar(
      'POST',
      '/v1.0/devices/' + encodeURIComponent(dispositivo) + '/commands',
      { commands },
      await sesion(),
    );
  }

  return {
    probar: sesion,
    async leer(parcela) {
      return lecturaDe(await estado(parcela.sensor));
    },
    async estadoValvula(parcela) {
      return valvulaDe(await estado(parcela.valvula)).abierta;
    },
    async abrir(parcela, segundos) {
      const v = valvulaDe(await estado(parcela.valvula));
      if (!v.codigo) throw new Fallo(502, 'Ese dispositivo no parece una válvula');
      const ordenes = [{ code: v.codigo, value: true }];
      if (v.cuentaAtras) ordenes.push({ code: v.cuentaAtras, value: segundos });
      await mandar(parcela.valvula, ordenes);
      return Boolean(v.cuentaAtras);
    },
    async cerrar(parcela) {
      const v = valvulaDe(await estado(parcela.valvula));
      if (!v.codigo) throw new Fallo(502, 'Ese dispositivo no parece una válvula');
      await mandar(parcela.valvula, [{ code: v.codigo, value: false }]);
    },
  };
}
