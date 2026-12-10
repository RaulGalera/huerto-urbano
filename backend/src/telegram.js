const ESTADOS = { ALARM: 'ALARMA', OK: 'RESUELTO', INSUFFICIENT_DATA: 'SIN DATOS' };

export function textoAviso(mensaje) {
  let datos;
  try {
    datos = JSON.parse(mensaje);
  } catch {
    return String(mensaje).slice(0, 4000);
  }
  if (!datos || !datos.AlarmName) return String(mensaje).slice(0, 4000);
  const estado = ESTADOS[datos.NewStateValue] || datos.NewStateValue;
  const lineas = [`${estado}: ${datos.AlarmName}`];
  if (datos.AlarmDescription) lineas.push(datos.AlarmDescription);
  if (datos.NewStateReason) lineas.push(datos.NewStateReason);
  if (datos.StateChangeTime) lineas.push(datos.StateChangeTime);
  return lineas.join('\n').slice(0, 4000);
}

export function crearHandler(enviar = fetch, entorno = process.env) {
  return async (evento) => {
    const url = `https://api.telegram.org/bot${entorno.TELEGRAM_TOKEN}/sendMessage`;
    for (const registro of evento.Records || []) {
      const respuesta = await enviar(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: entorno.TELEGRAM_CHAT, text: textoAviso(registro.Sns.Message) }),
      });
      if (!respuesta.ok) throw new Error(`Telegram respondio ${respuesta.status}`);
    }
  };
}

export const handler = crearHandler();
