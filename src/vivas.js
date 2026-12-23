import { estadoSiembra, sumarDias, tiemposPropios } from './cultivos';
import { delGrupo } from './indice';
import { enTemporada } from './util';

export const DIAS_TRAS_COSECHAR = 14;
export const DIAS_SIN_COSECHAR = 45;
const DIAS_SIN_FECHA = 120;

function ultimaCosecha(cosechas, siembraId) {
  return delGrupo(cosechas, 'siembraId', siembraId).reduce((a, c) => (c.fecha > a ? c.fecha : a), '');
}

function sigueEnTierra(siembra, cosechas, hoy, tiempos) {
  const ultima = ultimaCosecha(cosechas, siembra.id);
  if (ultima) return sumarDias(ultima, DIAS_TRAS_COSECHAR) >= hoy;
  const estado = estadoSiembra(siembra, cosechas, hoy, tiempos);
  if (!estado) return sumarDias(siembra.fecha, DIAS_SIN_FECHA) >= hoy;
  return sumarDias(estado.fecha, DIAS_SIN_COSECHAR) >= hoy;
}

export function siembrasVivas(datos, hoy) {
  const temporadas = new Map((datos.temporadas || []).map((x) => [x.id, x]));
  const cosechas = datos.cosechas || [];
  let tiempos;
  return (datos.siembras || []).filter((s) => {
    const suya = temporadas.get(s.temporadaId);
    if (suya && enTemporada(hoy, suya)) return true;
    if (!s.fecha || s.fecha > hoy) return false;
    if (!tiempos) tiempos = tiemposPropios({ ...datos, cosechas });
    return sigueEnTierra(s, cosechas, hoy, tiempos);
  });
}

export function vivasDeAntes(datos, hoy) {
  const actuales = new Set((datos.temporadas || []).filter((x) => enTemporada(hoy, x)).map((x) => x.id));
  return siembrasVivas(datos, hoy).filter((s) => !actuales.has(s.temporadaId));
}
