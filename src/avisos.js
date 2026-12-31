import { Platform } from 'react-native';
import { fechaLocal } from './util';
import { delGrupo } from './indice';
import { LLUVIA_COMO_RIEGO } from './tiempo';
import { t } from './idioma';
import { diasParaRegar, tieneGoteoAuto } from './riego';
import { recordatorioSiembra } from './cultivos';
import { nombreEnFrase } from './guia';
import { moduloAvisos } from './notificaciones';

export const HORA_AVISO = 9;
export const DIAS_PROGRAMADOS = 7;
const PREFIJO = 'riego-';
const PREFIJO_SIEMBRA = 'siembra-';
const CANAL = 'riego';

function diasEntre(desde, hasta) {
  return Math.round((new Date(hasta + 'T00:00:00') - new Date(desde + 'T00:00:00')) / 86400000);
}

export function leCaeLaLluvia(parcela) {
  return parcela.aireLibre !== 'no';
}

export function ultimaAgua(datos, parcela, fecha) {
  const r = delGrupo(datos.riegos, 'parcelaId', parcela.id).reduce(
    (a, x) => (x.fecha <= fecha && (!a || x.fecha > a.fecha) ? x : a),
    null,
  );
  let mejor = r ? { fecha: r.fecha, lluvia: false } : null;
  if (leCaeLaLluvia(parcela)) {
    const lluvias = (datos.ajustes && datos.ajustes.lluvias) || {};
    Object.keys(lluvias).forEach((f) => {
      if (lluvias[f] >= LLUVIA_COMO_RIEGO && f <= fecha && (!mejor || f > mejor.fecha))
        mejor = { fecha: f, lluvia: true, mm: lluvias[f] };
    });
  }
  return mejor ? { ...mejor, dias: diasEntre(mejor.fecha, fecha) } : null;
}

export function sinRegar(datos, fecha) {
  return datos.parcelas
    .filter((p) => !tieneGoteoAuto(p))
    .map((p) => {
      const u = ultimaAgua(datos, p, fecha);
      return {
        parcela: p,
        dias: u ? u.dias : null,
        lluvia: u ? u.lluvia : false,
        cada: diasParaRegar(datos, p, fecha),
      };
    })
    .filter((a) => a.cada !== null && (a.dias === null || a.dias >= a.cada));
}

export function textoAviso(lista) {
  const titulo =
    lista.length === 1
      ? t('Toca regar') + ': ' + lista[0].parcela.nombre
      : t('Toca regar') + ': ' + lista.length + ' ' + t('parcelas');
  const cuerpo = lista
    .map(
      (a) =>
        a.parcela.nombre +
        ' (' +
        (a.dias === null ? t('nunca regada') : a.dias + ' ' + t(a.dias === 1 ? 'día sin riego' : 'días sin riego')) +
        ')',
    )
    .join(', ');
  return { titulo, cuerpo };
}

export function planAvisos(datos, ahora) {
  const plan = [];
  for (let i = 0; i <= DIAS_PROGRAMADOS; i++) {
    const cuando = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i, HORA_AVISO, 0, 0);
    if (cuando <= ahora || plan.length >= DIAS_PROGRAMADOS) continue;
    const lista = sinRegar(datos, fechaLocal(cuando));
    if (lista.length) plan.push({ id: PREFIJO + fechaLocal(cuando), fecha: cuando, ...textoAviso(lista) });
  }
  return plan;
}

export function textoSiembra(lista, maximo = 3) {
  const nombres = lista
    .slice(0, maximo)
    .map((k) => nombreEnFrase(k))
    .join(', ');
  const resto = lista.length - maximo;
  return resto > 0 ? nombres + ' ' + t('y') + ' ' + resto + ' ' + t('más') : nombres;
}

export function planSiembra(datos, ahora) {
  const plan = [];
  for (let i = 0; i <= 1; i++) {
    const cuando = new Date(ahora.getFullYear(), ahora.getMonth() + i, 1, HORA_AVISO, 0, 0);
    if (cuando <= ahora) continue;
    const lista = recordatorioSiembra(datos, fechaLocal(cuando));
    if (lista.length)
      plan.push({
        id: PREFIJO_SIEMBRA + fechaLocal(cuando).slice(0, 7),
        fecha: cuando,
        titulo: t('Empieza la época de sembrar'),
        cuerpo: t('Ya puedes sembrar') + ': ' + textoSiembra(lista) + '.',
      });
  }
  return plan;
}

function modulo() {
  if (Platform.OS === 'web') return null;
  const N = moduloAvisos();
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  return N;
}

async function prepararCanal(N) {
  if (Platform.OS !== 'android') return;
  try {
    await N.setNotificationChannelAsync(CANAL, { name: t('Avisos de riego'), importance: N.AndroidImportance.DEFAULT });
  } catch {
    return;
  }
}

export async function pedirPermiso() {
  const N = modulo();
  if (!N) return false;
  await prepararCanal(N);
  const actual = await N.getPermissionsAsync();
  if (actual.granted) return true;
  const nuevo = await N.requestPermissionsAsync();
  return !!nuevo.granted;
}

let turno = Promise.resolve();
let ultimoPedido = 0;

export function programarAvisos(datos, activo) {
  const pedido = ++ultimoPedido;
  const mio = turno.then(() => (pedido === ultimoPedido ? ponerAvisos(datos, activo) : 0));
  turno = mio.catch(() => {});
  return mio;
}

async function ponerAvisos(datos, activo) {
  const N = modulo();
  if (!N) return 0;
  const previos = await N.getAllScheduledNotificationsAsync();
  await Promise.all(
    previos
      .filter((p) => [PREFIJO, PREFIJO_SIEMBRA].some((x) => String(p.identifier).startsWith(x)))
      .map((p) => N.cancelScheduledNotificationAsync(p.identifier)),
  );
  if (!activo) return 0;
  const permiso = await N.getPermissionsAsync();
  if (!permiso.granted) return 0;
  await prepararCanal(N);
  const ahora = new Date();
  const plan = [...planAvisos(datos, ahora), ...planSiembra(datos, ahora)];
  for (const a of plan) {
    await N.scheduleNotificationAsync({
      identifier: a.id,
      content: { title: a.titulo, body: a.cuerpo },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: a.fecha, channelId: CANAL },
    });
  }
  return plan.length;
}

export async function probarAviso(datos) {
  const N = modulo();
  if (!N) return false;
  const lista = sinRegar(datos, fechaLocal(new Date()));
  const texto = lista.length
    ? textoAviso(lista)
    : { titulo: t('Avisos de riego'), cuerpo: t('Todas tus parcelas están regadas.') };
  await prepararCanal(N);
  await N.scheduleNotificationAsync({
    content: { title: texto.titulo, body: texto.cuerpo },
    trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CANAL },
  });
  return true;
}
