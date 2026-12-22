export const ZONAS = ['fria', 'templada', 'calida'];
export const ZONA_POR_DEFECTO = 'templada';
export const ANIOS_CLIMA = 5;

const TEXTOS = { fria: 'Clima frío', templada: 'Clima templado', calida: 'Clima cálido' };
const HELADAS = {
  fria: { ultima: '05-10', primera: '10-15' },
  templada: { ultima: '04-01', primera: '11-15' },
  calida: { ultima: null, primera: null },
};
const ULTIMA_HELADA_FRIA = 90;
const ULTIMA_HELADA_CALIDA = 41;
const MEDIA_MARZO_CALIDA = 13;
const MEDIO_ANIO = 184;
const DIAS_ANIO_COMPLETO = 360;

export function textoZona(zona) {
  return TEXTOS[zona];
}

export function mismoLugar(clima, ciudad) {
  return Boolean(clima && ciudad) && clima.latitud === ciudad.latitud && clima.longitud === ciudad.longitud;
}

export function zonaDe(ajustes) {
  const { ciudad, clima, zona } = ajustes || {};
  const sur = Boolean(ciudad && ciudad.latitud < 0);
  if (ZONAS.includes(zona)) return { zona, sur, origen: 'manual', ...(sur ? {} : HELADAS[zona]) };
  if (mismoLugar(clima, ciudad) && ZONAS.includes(clima.zona))
    return { zona: clima.zona, sur, origen: 'lugar', ultima: clima.ultima, primera: clima.primera };
  return { zona: ZONA_POR_DEFECTO, sur, origen: 'defecto', ...(sur ? {} : HELADAS[ZONA_POR_DEFECTO]) };
}

function tramos(meses) {
  if (meses.length === 12) return [[1, 12]];
  const lista = [];
  meses.forEach((m) => {
    const anterior = m === 1 ? 12 : m - 1;
    if (meses.includes(anterior)) return;
    let largo = 1;
    while (meses.includes(((m - 1 + largo) % 12) + 1)) largo++;
    lista.push([m, m + largo - 1]);
  });
  return lista;
}

function moverTramo([inicio, fin], zona) {
  const primavera = inicio < 6;
  if (zona === 'fria') {
    if (!primavera) return [inicio - 1, fin - 1];
    const nuevoFin = fin >= 7 ? fin - 1 : fin;
    return [inicio + 1, Math.max(inicio + 1, nuevoFin)];
  }
  if (!primavera) return [inicio, fin + 1];
  return [Math.max(1, inicio - 1), fin >= 7 ? fin + 1 : fin];
}

function haciaElSur(meses) {
  return meses.map((m) => ((m + 5) % 12) + 1);
}

export function mesesEnZona(info, { zona, sur } = {}) {
  let meses = info.meses;
  if (info.zonas && info.zonas[zona]) meses = info.zonas[zona];
  else if (zona === 'fria' || zona === 'calida') {
    const nuevos = new Set();
    tramos(info.meses).forEach((tramo) => {
      const [desde, hasta] = moverTramo(tramo, zona);
      for (let m = desde; m <= hasta; m++) nuevos.add(((m + 11) % 12) + 1);
    });
    meses = [...nuevos];
  }
  return [...(sur ? haciaElSur(meses) : meses)].sort((a, b) => a - b);
}

function dosCifras(n) {
  return String(n).padStart(2, '0');
}

function mover(iso, dias) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function finDeMes(anio, mes) {
  return anio + '-' + dosCifras(mes) + '-' + dosCifras(new Date(Date.UTC(anio, mes, 0)).getUTCDate());
}

function limitePorHelada(info, fecha, primera) {
  if (!info.heladiza || !primera) return null;
  const anio = Number(fecha.slice(0, 4));
  const helada = [anio, anio + 1].map((a) => a + '-' + primera).find((f) => f > fecha);
  return mover(helada, -info.dias);
}

export function epocaSiembra(info, fecha, zona = zonaDe()) {
  const meses = mesesEnZona(info, zona);
  if (meses.length === 12) return { enEpoca: true, todoElAnio: true, hasta: null, meses };
  let mes = Number(fecha.slice(5, 7));
  let anio = Number(fecha.slice(0, 4));
  if (!meses.includes(mes)) return { enEpoca: false, todoElAnio: false, hasta: null, meses };
  for (;;) {
    const siguiente = (mes % 12) + 1;
    if (!meses.includes(siguiente)) break;
    if (siguiente === 1) anio++;
    mes = siguiente;
  }
  const fin = finDeMes(anio, mes);
  const limite = limitePorHelada(info, fecha, zona.primera);
  const hasta = limite && limite < fin ? limite : fin;
  if (hasta < fecha) return { enEpoca: false, todoElAnio: false, hasta: null, meses };
  return { enEpoca: true, todoElAnio: false, hasta, meses };
}

export function puedeHelar(fecha, zona) {
  const { ultima, primera, sur } = zona;
  const dia = fecha.slice(5);
  if (sur) return Boolean(ultima && primera) && dia >= primera && dia <= ultima;
  return Boolean(ultima && dia <= ultima) || Boolean(primera && dia >= primera);
}

function diaDelAnio(iso) {
  return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(iso.slice(0, 4) + '-01-01T00:00:00Z')) / 86400000) + 1;
}

function cuantil(lista, parte) {
  const orden = [...lista].sort((a, b) => a - b);
  return orden[Math.floor((orden.length - 1) * parte)];
}

function aFecha(dia, sur) {
  return mover('2023-01-01', dia - 1 - (sur ? MEDIO_ANIO : 0)).slice(5);
}

export function calcularClima(diario, latitud) {
  const sur = latitud < 0;
  const anios = {};
  diario.time.forEach((f, i) => {
    const minima = diario.temperature_2m_min[i];
    const maxima = diario.temperature_2m_max[i];
    if (minima === null || maxima === null) return;
    const fecha = sur ? mover(f, MEDIO_ANIO) : f;
    const anio = fecha.slice(0, 4);
    if (!anios[anio]) anios[anio] = { dias: 0, ultima: 0, primera: 999, marzo: [] };
    const a = anios[anio];
    const dia = diaDelAnio(fecha);
    a.dias++;
    if (minima <= 0 && dia <= 212) a.ultima = Math.max(a.ultima, dia);
    if (minima <= 0 && dia > 212) a.primera = Math.min(a.primera, dia);
    if (fecha.slice(5, 7) === '03') a.marzo.push((minima + maxima) / 2);
  });
  const completos = Object.values(anios).filter((a) => a.dias >= DIAS_ANIO_COMPLETO);
  if (!completos.length) return null;
  const normal = cuantil(
    completos.map((a) => a.ultima),
    0.5,
  );
  const ultima = cuantil(
    completos.map((a) => a.ultima),
    0.75,
  );
  const primera = cuantil(
    completos.map((a) => a.primera),
    0.25,
  );
  const marzo = completos.flatMap((a) => a.marzo);
  const media = marzo.reduce((a, b) => a + b, 0) / marzo.length;
  let zona = 'templada';
  if (normal >= ULTIMA_HELADA_FRIA) zona = 'fria';
  else if (normal < ULTIMA_HELADA_CALIDA && media >= MEDIA_MARZO_CALIDA) zona = 'calida';
  return {
    zona,
    ultima: ultima > 0 ? aFecha(ultima, sur) : null,
    primera: primera < 999 ? aFecha(primera, sur) : null,
  };
}

export async function obtenerClima(latitud, longitud, anioActual = new Date().getFullYear()) {
  const url =
    'https://archive-api.open-meteo.com/v1/archive?latitude=' +
    latitud +
    '&longitude=' +
    longitud +
    '&start_date=' +
    (anioActual - ANIOS_CLIMA) +
    '-01-01&end_date=' +
    (anioActual - 1) +
    '-12-31&daily=temperature_2m_min,temperature_2m_max&timezone=auto';
  const r = await fetch(url);
  if (!r.ok) throw new Error('No se pudo obtener el clima');
  const clima = calcularClima((await r.json()).daily, latitud);
  if (!clima) throw new Error('No hay datos del clima');
  return { latitud, longitud, ...clima };
}
