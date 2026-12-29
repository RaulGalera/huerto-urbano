import { claveDeCultivo, estadoSiembra, sumarDias, tiemposPropios } from './cultivos';
import { delGrupo, recordar } from './indice';
import { enTemporada } from './util';

export const DIAS_TRAS_COSECHAR = 14;
export const DIAS_SIN_COSECHAR = 45;
const DIAS_SIN_FECHA = 120;

const DAN_VARIAS_VECES = new Set([
  'tomate',
  'pimiento',
  'calabacin',
  'berenjena',
  'pepino',
  'judia verde',
  'guindilla',
  'fresa',
  'haba',
  'guisante',
  'alcachofa',
  'esparrago',
  'acelga',
  'espinaca',
  'kale',
  'rucula',
  'borraja',
  'perejil',
  'cilantro',
  'albahaca',
  'cebollino',
]);

function ultimaCosecha(cosechas, siembraId) {
  return delGrupo(cosechas, 'siembraId', siembraId).reduce((a, c) => (c.fecha > a ? c.fecha : a), '');
}

export function daVariasVeces(cultivo) {
  return DAN_VARIAS_VECES.has(claveDeCultivo(cultivo));
}

export function sigueEnTierra(siembra, cosechas, hoy, tiempos) {
  const ultima = ultimaCosecha(cosechas, siembra.id);
  if (ultima) return sumarDias(ultima, DIAS_TRAS_COSECHAR) >= hoy;
  const estado = estadoSiembra(siembra, cosechas, hoy, tiempos);
  if (!estado) return sumarDias(siembra.fecha, DIAS_SIN_FECHA) >= hoy;
  return sumarDias(estado.fecha, DIAS_SIN_COSECHAR) >= hoy;
}

function recogidaDeUnaVez(siembra, cosechas) {
  const conocida = claveDeCultivo(siembra.cultivo);
  return Boolean(conocida) && !DAN_VARIAS_VECES.has(conocida) && ultimaCosecha(cosechas, siembra.id) !== '';
}

const buscarVivas = recordar((siembras = [], cosechas = [], todas = [], hoy) => {
  const temporadas = new Map(todas.map((x) => [x.id, x]));
  let tiempos;
  return siembras.filter((s) => {
    const suya = temporadas.get(s.temporadaId);
    if (s.fecha > hoy) return false;
    if (suya && enTemporada(hoy, suya) && !recogidaDeUnaVez(s, cosechas)) return true;
    if (!s.fecha) return false;
    if (!tiempos) tiempos = tiemposPropios({ siembras, cosechas });
    return sigueEnTierra(s, cosechas, hoy, tiempos);
  });
});

export function siembrasVivas({ siembras, cosechas, temporadas }, hoy) {
  return buscarVivas(siembras, cosechas, temporadas, hoy);
}

export function sigueDando(siembra, cosechas, hoy) {
  const ultima = ultimaCosecha(cosechas, siembra.id);
  return Boolean(ultima) && daVariasVeces(siembra.cultivo) && sumarDias(ultima, DIAS_TRAS_COSECHAR) >= hoy;
}

export function porCosechar(datos, hoy) {
  const tiempos = tiemposPropios(datos);
  const puesto = (s) => {
    const e = estadoSiembra(s, datos.cosechas, hoy, tiempos);
    if (e && e.lista) return 0;
    if (sigueDando(s, datos.cosechas, hoy)) return 1;
    if (e && e.cosechada) return 3;
    return 2;
  };
  const falta = (s) => {
    const e = estadoSiembra(s, datos.cosechas, hoy, tiempos);
    return e ? e.faltan : 999;
  };
  return siembrasVivas(datos, hoy)
    .map((siembra) => ({ siembra, puesto: puesto(siembra), falta: falta(siembra) }))
    .sort((a, b) => a.puesto - b.puesto || a.falta - b.falta);
}

export function vivasDeAntes(datos, hoy) {
  const actuales = new Set((datos.temporadas || []).filter((x) => enTemporada(hoy, x)).map((x) => x.id));
  return siembrasVivas(datos, hoy).filter((s) => !actuales.has(s.temporadaId));
}
