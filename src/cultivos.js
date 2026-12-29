import { delGrupo, recordar } from './indice';
import { claveEnCatalogo } from './precios';
import { epocaSiembra, mesesEnZona, zonaDe } from './clima';
import { diasPrevistos } from './diasCosecha';
import { claveCultivo, mayuscula } from './util';
import { calcularTiempos, tiempoDe } from './tiemposPropios';

export const cultivos = {
  tomate: { familia: 'solanáceas', dias: 80, semillero: 50, meses: [2, 3, 4, 5], agua: 'alta', heladiza: true },
  lechuga: { familia: 'compuestas', dias: 50, semillero: 25, meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], agua: 'alta' },
  pimiento: { familia: 'solanáceas', dias: 90, semillero: 60, meses: [2, 3, 4, 5], agua: 'alta', heladiza: true },
  calabacin: { familia: 'cucurbitáceas', dias: 55, meses: [3, 4, 5, 6], agua: 'alta', heladiza: true },
  cebolla: { familia: 'aliáceas', dias: 120, semillero: 60, meses: [1, 2, 9, 10, 11], agua: 'baja' },
  patata: { familia: 'solanáceas', dias: 100, meses: [2, 3, 4, 8], agua: 'media', zonas: { fria: [4, 5] } },
  zanahoria: { familia: 'umbelíferas', dias: 90, meses: [2, 3, 4, 5, 6, 7, 8, 9], agua: 'media' },
  berenjena: { familia: 'solanáceas', dias: 95, semillero: 50, meses: [3, 4, 5], agua: 'alta', heladiza: true },
  pepino: { familia: 'cucurbitáceas', dias: 60, meses: [3, 4, 5, 6], agua: 'alta', heladiza: true },
  'judia verde': { familia: 'leguminosas', dias: 60, meses: [4, 5, 6, 7], agua: 'alta', heladiza: true },
  fresa: { familia: 'rosáceas', dias: 90, meses: [3, 4, 9, 10], agua: 'alta' },
  espinaca: { familia: 'quenopodiáceas', dias: 45, meses: [2, 3, 9, 10, 11], agua: 'media' },
  acelga: { familia: 'quenopodiáceas', dias: 60, meses: [2, 3, 4, 5, 6, 7, 8, 9], agua: 'media' },
  ajo: {
    familia: 'aliáceas',
    dias: 130,
    diasFrio: 210,
    meses: [10, 11, 12, 1],
    agua: 'baja',
    zonas: { fria: [2, 3, 10, 11] },
  },
  brocoli: { familia: 'crucíferas', dias: 85, semillero: 40, meses: [6, 7, 8, 9], agua: 'alta' },
  puerro: { familia: 'aliáceas', dias: 120, semillero: 80, meses: [2, 3, 4, 8, 9], agua: 'media' },
  haba: {
    familia: 'leguminosas',
    dias: 120,
    diasFrio: 150,
    meses: [10, 11, 12],
    agua: 'baja',
    zonas: { fria: [2, 3, 10, 11] },
  },
  guisante: {
    familia: 'leguminosas',
    dias: 70,
    diasFrio: 120,
    meses: [10, 11, 12, 1, 2],
    agua: 'baja',
    zonas: { fria: [2, 3, 4] },
  },
  rabano: { familia: 'crucíferas', dias: 30, meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], agua: 'media' },
  melon: { familia: 'cucurbitáceas', dias: 90, meses: [3, 4, 5], agua: 'alta', heladiza: true },
  sandia: { familia: 'cucurbitáceas', dias: 90, meses: [3, 4, 5], agua: 'alta', heladiza: true },
  coliflor: { familia: 'crucíferas', dias: 100, semillero: 40, meses: [6, 7, 8], agua: 'alta' },
  calabaza: { familia: 'cucurbitáceas', dias: 110, meses: [3, 4, 5], agua: 'alta', heladiza: true },
  remolacha: { familia: 'quenopodiáceas', dias: 90, meses: [3, 4, 5, 6, 7, 8], agua: 'media' },
  col: { familia: 'crucíferas', dias: 120, semillero: 40, meses: [2, 3, 4, 5, 6, 7, 8, 9], agua: 'alta' },
  lombarda: { familia: 'crucíferas', dias: 120, semillero: 40, meses: [5, 6, 7, 8], agua: 'alta' },
  'col de bruselas': { familia: 'crucíferas', dias: 130, meses: [4, 5, 6], agua: 'alta' },
  kale: { familia: 'crucíferas', dias: 65, meses: [3, 4, 7, 8, 9], agua: 'media' },
  nabo: { familia: 'crucíferas', dias: 60, meses: [3, 4, 8, 9, 10], agua: 'media' },
  colirrabano: { familia: 'crucíferas', dias: 65, meses: [3, 4, 7, 8, 9], agua: 'media' },
  rucula: { familia: 'crucíferas', dias: 45, meses: [3, 4, 5, 8, 9, 10], agua: 'media' },
  'pak choi': { familia: 'crucíferas', dias: 50, meses: [3, 4, 8, 9], agua: 'alta' },
  escarola: { familia: 'compuestas', dias: 85, meses: [7, 8, 9, 10], agua: 'alta' },
  achicoria: { familia: 'compuestas', dias: 90, meses: [8, 9, 10, 11], agua: 'media' },
  canonigo: { familia: 'valerianáceas', dias: 55, meses: [8, 9, 10], agua: 'media' },
  alcachofa: { familia: 'compuestas', dias: 180, meses: [7, 8, 9], agua: 'alta' },
  cardo: { familia: 'compuestas', dias: 170, meses: [4, 5, 6], agua: 'media' },
  apio: { familia: 'umbelíferas', dias: 150, meses: [3, 4, 5, 6], agua: 'alta' },
  perejil: { familia: 'umbelíferas', dias: 85, meses: [2, 3, 4, 5, 6, 7, 8, 9], agua: 'media' },
  cilantro: { familia: 'umbelíferas', dias: 50, meses: [3, 4, 5, 6, 7], agua: 'media' },
  hinojo: { familia: 'umbelíferas', dias: 100, meses: [6, 7, 8, 9], agua: 'media' },
  chirivia: { familia: 'umbelíferas', dias: 120, meses: [3, 4, 5], agua: 'media' },
  albahaca: { familia: 'labiadas', dias: 50, meses: [3, 4, 5, 6], agua: 'media', heladiza: true },
  borraja: { familia: 'boragináceas', dias: 60, meses: [3, 4, 8, 9, 10, 11], agua: 'media' },
  maiz: { familia: 'gramíneas', dias: 85, meses: [4, 5, 6], agua: 'alta', heladiza: true },
  boniato: { familia: 'convolvuláceas', dias: 120, meses: [4, 5, 6], agua: 'media', heladiza: true },
  garbanzo: { familia: 'leguminosas', dias: 120, meses: [2, 3, 4], agua: 'baja' },
  esparrago: { familia: 'asparagáceas', dias: 730, meses: [1, 2, 3], agua: 'media' },
  cebollino: { familia: 'aliáceas', dias: 80, meses: [3, 4, 5, 9], agua: 'media' },
  guindilla: { familia: 'solanáceas', dias: 100, semillero: 60, meses: [2, 3, 4], agua: 'media', heladiza: true },
};

const NOMBRES_MES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function nombreMes(mes) {
  return NOMBRES_MES[mes - 1];
}

export function infoCultivo(nombre) {
  const clave = claveDeCultivo(nombre);
  return clave === null ? null : cultivos[clave];
}

export function sumarDias(iso, dias) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function diferenciaDias(desde, hasta) {
  return Math.round((new Date(hasta + 'T00:00:00Z') - new Date(desde + 'T00:00:00Z')) / 86400000);
}

const clavesHechas = new Map();

export function claveDeCultivo(nombre) {
  if (!clavesHechas.has(nombre)) clavesHechas.set(nombre, claveEnCatalogo(cultivos, nombre || ''));
  return clavesHechas.get(nombre);
}

export function claveComun(nombre) {
  return claveDeCultivo(nombre) || claveCultivo(nombre);
}

export function cultivosDe(siembras) {
  const vistos = new Map();
  siembras.forEach((s) => {
    const clave = claveComun(s.cultivo);
    if (clave && !vistos.has(clave)) vistos.set(clave, mayuscula(s.cultivo.trim()));
  });
  return [...vistos].map(([id, texto]) => ({ id, texto })).sort((a, b) => a.texto.localeCompare(b.texto));
}

const tiemposDe = recordar((siembras, cosechas) => calcularTiempos({ siembras, cosechas }, cultivos, claveDeCultivo));

export function tiemposPropios({ siembras, cosechas }) {
  return tiemposDe(siembras, cosechas);
}

export function tiempoPropio(siembra, tiempos) {
  return tiempoDe(siembra, tiempos, cultivos, claveDeCultivo);
}

export function diasHastaCosecha(siembra, tiempos) {
  const propio = tiempoPropio(siembra, tiempos);
  if (propio) return propio.dias;
  const info = infoCultivo(siembra.cultivo);
  return info ? diasPrevistos(info, siembra) : null;
}

export function fechaCosecha(siembra, tiempos) {
  const dias = diasHastaCosecha(siembra, tiempos);
  if (!dias || !siembra.fecha) return null;
  return sumarDias(siembra.fecha, dias);
}

export function estadoSiembra(siembra, cosechas, hoy, tiempos) {
  const fecha = fechaCosecha(siembra, tiempos);
  if (!fecha) return null;
  const faltan = diferenciaDias(hoy, fecha);
  const cosechada = delGrupo(cosechas, 'siembraId', siembra.id).length > 0;
  if (faltan > 0) return { fecha, faltan, lista: false, cosechada };
  return { fecha, faltan, lista: !cosechada, cosechada };
}

export function paraSembrar(mes, zona) {
  return Object.keys(cultivos)
    .filter((k) => mesesEnZona(cultivos[k], zona).includes(mes))
    .sort();
}

export function empiezaSiembra(mes, zona) {
  const anterior = mes === 1 ? 12 : mes - 1;
  return paraSembrar(mes, zona).filter((k) => !mesesEnZona(cultivos[k], zona).includes(anterior));
}

export function ultimosDias(fecha, zona, dias = 15) {
  const limite = sumarDias(fecha, dias);
  return Object.keys(cultivos)
    .map((clave) => ({ clave, hasta: epocaSiembra(cultivos[clave], fecha, zona).hasta }))
    .filter((x) => x.hasta && x.hasta <= limite)
    .sort((a, b) => a.hasta.localeCompare(b.hasta) || a.clave.localeCompare(b.clave));
}

export function recordatorioSiembra(datos, fecha) {
  const inicioMes = fecha.slice(0, 8) + '01';
  const clave = (s) => claveDeCultivo(s.cultivo);
  const sembrados = new Set(datos.siembras.filter((s) => s.fecha >= inicioMes && s.fecha <= fecha).map(clave));
  const conocidos = new Set(datos.siembras.map(clave));
  return empiezaSiembra(Number(fecha.slice(5, 7)), zonaDe(datos.ajustes))
    .filter((k) => !sembrados.has(k))
    .sort((a, b) => Number(conocidos.has(b)) - Number(conocidos.has(a)) || a.localeCompare(b));
}
