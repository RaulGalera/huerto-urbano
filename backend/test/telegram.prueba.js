import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearHandler, textoAviso } from '../src/telegram.js';

const alarma = JSON.stringify({
  AlarmName: 'huerto-api-errores-api',
  AlarmDescription: 'La Lambda de la API ha fallado',
  NewStateValue: 'ALARM',
  NewStateReason: 'Threshold Crossed',
  StateChangeTime: '2026-12-03T10:00:00.000+0000',
});

function falsoEnvio(ok = true) {
  const llamadas = [];
  const enviar = async (url, opciones) => {
    llamadas.push({ url, cuerpo: JSON.parse(opciones.body) });
    return { ok, status: ok ? 200 : 401 };
  };
  return { enviar, llamadas };
}

const entorno = { TELEGRAM_TOKEN: '123:abc', TELEGRAM_CHAT: '999' };

test('convierte una alarma de CloudWatch en un texto corto', () => {
  const texto = textoAviso(alarma);
  assert.match(texto, /^ALARMA: huerto-api-errores-api/);
  assert.match(texto, /La Lambda de la API ha fallado/);
  assert.match(texto, /Threshold Crossed/);
});

test('cuando la alarma se resuelve lo dice', () => {
  const texto = textoAviso(JSON.stringify({ AlarmName: 'x', NewStateValue: 'OK' }));
  assert.equal(texto, 'RESUELTO: x');
});

test('un mensaje que no es una alarma se manda tal cual', () => {
  assert.equal(textoAviso('Prueba de avisos'), 'Prueba de avisos');
  assert.equal(textoAviso('{"a":1}'), '{"a":1}');
});

test('los textos largos se cortan al limite de Telegram', () => {
  assert.equal(textoAviso('a'.repeat(5000)).length, 4000);
});

test('manda cada aviso al chat del bot', async () => {
  const { enviar, llamadas } = falsoEnvio();
  await crearHandler(enviar, entorno)({ Records: [{ Sns: { Message: alarma } }, { Sns: { Message: 'hola' } }] });
  assert.equal(llamadas.length, 2);
  assert.equal(llamadas[0].url, 'https://api.telegram.org/bot123:abc/sendMessage');
  assert.equal(llamadas[0].cuerpo.chat_id, '999');
  assert.equal(llamadas[1].cuerpo.text, 'hola');
});

test('si Telegram falla la Lambda falla y no muestra el token', async () => {
  const { enviar } = falsoEnvio(false);
  await assert.rejects(
    crearHandler(enviar, entorno)({ Records: [{ Sns: { Message: 'hola' } }] }),
    (e) => e.message === 'Telegram respondio 401' && !e.message.includes('abc'),
  );
});
