import { cultivos, fechaCosecha, infoCultivo, sumarDias, tiemposPropios } from './cultivos';
import { epocaSiembra, mesesEnZona, zonaDe } from './clima';
import { claveCultivoCatalogo } from './consejos';
import { diasPrevistos } from './diasCosecha';
import { FICHAS } from './guia';
import { delGrupo } from './indice';
import { sirve } from './semillas';
import { diasDelMes, nombreSiembra } from './util';
import { daVariasVeces, DIAS_SIN_COSECHAR } from './vivas';

export const DIAS_DE_COSECHA = 30;
export const DIAS_DANDO = 75;
export const MESES_VISTA = 6;
const IDEAS_POR_MES = 3;
const PASO = 7;
const PUNTOS = { tienes: 4, conoces: 2, facil: 1 };

function dos(n) {
  return String(n).padStart(2, '0');
}

function ultimoDia(anio, mes) {
  return anio + '-' + dos(mes) + '-' + dos(Math.max(...diasDelMes(anio, mes - 1).filter(Boolean)));
}

function mesDe(iso) {
  return Number(iso.slice(5, 7));
}

function mesesEntre(desde, hasta) {
  const meses = new Set();
  let dia = desde.slice(0, 8) + '01';
  while (dia <= hasta && meses.size < 12) {
    meses.add(mesDe(dia));
    dia = sumarDias(dia, 32).slice(0, 8) + '01';
  }
  return [...meses];
}

function llegada(info, fecha) {
  return sumarDias(fecha, diasPrevistos(info, { fecha, origen: 'semilla' }));
}

export function filaCultivo(clave, zona, anio) {
  const info = cultivos[clave];
  const siembra = mesesEnZona(info, zona);
  const cosecha = new Set();
  siembra.forEach((m) => {
    const desde = llegada(info, anio + '-' + dos(m) + '-01');
    const hasta = llegada(info, ultimoDia(anio, m));
    mesesEntre(desde, hasta).forEach((x) => cosecha.add(x));
  });
  return { clave, siembra, cosecha: [...cosecha].sort((a, b) => a - b), anios: Math.floor(info.dias / 365) };
}

export function filasCultivos(zona, anio, mes = null) {
  return Object.keys(cultivos)
    .map((clave) => filaCultivo(clave, zona, anio))
    .filter((f) => !mes || f.siembra.includes(mes) || f.cosecha.includes(mes));
}

export function posicionEnAnio(iso, anio) {
  const inicio = Date.parse(anio + '-01-01T00:00:00Z');
  const fin = Date.parse(anio + 1 + '-01-01T00:00:00Z');
  const valor = (Date.parse(iso + 'T00:00:00Z') - inicio) / (fin - inicio);
  return Math.min(1, Math.max(0, valor));
}

function cosechasDe(datos, siembra) {
  return delGrupo(datos.cosechas, 'siembraId', siembra.id)
    .filter((c) => c.fecha)
    .map((c) => c.fecha)
    .sort();
}

export function barrasDelAnio(datos, anio) {
  const primero = anio + '-01-01';
  const ultimo = anio + '-12-31';
  const tiempos = tiemposPropios(datos);
  return datos.siembras
    .filter((s) => s.fecha)
    .map((s) => {
      const cosechas = cosechasDe(datos, s);
      const prevista = fechaCosecha(s, tiempos);
      const hasta = cosechas.length ? cosechas[cosechas.length - 1] : prevista || s.fecha;
      return { id: s.id, siembra: s, nombre: nombreSiembra(s), desde: s.fecha, hasta, prevista, cosechas };
    })
    .filter((b) => b.desde <= ultimo && b.hasta >= primero)
    .map((b) => ({
      ...b,
      inicio: posicionEnAnio(b.desde, anio),
      fin: posicionEnAnio(b.hasta, anio),
      puntos: b.cosechas.filter((f) => f >= primero && f <= ultimo).map((f) => posicionEnAnio(f, anio)),
    }))
    .sort((a, b) => a.desde.localeCompare(b.desde) || a.nombre.localeCompare(b.nombre));
}

export function aniosConDatos(datos, fecha) {
  const actual = Number(fecha.slice(0, 4));
  const anios = new Set([actual]);
  datos.siembras.filter((s) => s.fecha).forEach((s) => anios.add(Number(s.fecha.slice(0, 4))));
  barrasDelAnio(datos, actual + 1).forEach(() => anios.add(actual + 1));
  return [...anios].sort((a, b) => a - b);
}

export function proximosMeses(fecha, cuantos = MESES_VISTA) {
  const meses = [];
  let dia = fecha.slice(0, 8) + '01';
  while (meses.length < cuantos) {
    dia = sumarDias(dia, 32).slice(0, 8) + '01';
    const anio = Number(dia.slice(0, 4));
    meses.push({ clave: dia.slice(0, 7), anio, mes: mesDe(dia), desde: dia, hasta: ultimoDia(anio, mesDe(dia)) });
  }
  return meses;
}

function ventanaCosecha(datos, siembra, fecha, tiempos) {
  const cosechas = cosechasDe(datos, siembra);
  const dura = daVariasVeces(siembra.cultivo) ? DIAS_DANDO : DIAS_DE_COSECHA;
  if (cosechas.length) return { desde: cosechas[0], hasta: sumarDias(cosechas[0], dura) };
  const prevista = fechaCosecha(siembra, tiempos);
  if (!prevista || sumarDias(prevista, DIAS_SIN_COSECHAR) < fecha) return null;
  const desde = prevista < fecha ? fecha : prevista;
  return { desde, hasta: sumarDias(prevista, dura) < desde ? desde : sumarDias(prevista, dura) };
}

function cuandoSembrar(info, mes, fecha, zona) {
  const primero = sumarDias(mes.desde, -Math.max(info.dias, info.diasFrio || 0) - (info.semillero || 0));
  let dia = primero < fecha ? fecha : primero;
  while (dia <= mes.hasta) {
    const llega = llegada(info, dia);
    if (llega >= mes.desde && llega <= mes.hasta && epocaSiembra(info, dia, zona).enEpoca) return dia;
    dia = sumarDias(dia, PASO);
  }
  return null;
}

function ideasPara(datos, mes, fecha, zona) {
  const tienes = new Set(
    (datos.semillas || []).filter((s) => sirve(s, fecha)).map((s) => claveCultivoCatalogo(s.cultivo)),
  );
  const conoces = new Set(datos.siembras.map((s) => claveCultivoCatalogo(s.cultivo)));
  return Object.keys(cultivos)
    .map((clave) => {
      const sembrar = cuandoSembrar(infoCultivo(clave), mes, fecha, zona);
      const puntos =
        (tienes.has(clave) ? PUNTOS.tienes : 0) +
        (conoces.has(clave) ? PUNTOS.conoces : 0) +
        (FICHAS[clave].dificultad === 'facil' ? PUNTOS.facil : 0);
      return { clave, sembrar, puntos, tienes: tienes.has(clave) };
    })
    .filter((x) => x.sembrar)
    .sort((a, b) => b.puntos - a.puntos || a.sembrar.localeCompare(b.sembrar) || a.clave.localeCompare(b.clave))
    .slice(0, IDEAS_POR_MES);
}

export function mesesDeCosecha(datos, fecha) {
  const zona = zonaDe(datos.ajustes);
  const tiempos = tiemposPropios(datos);
  const ventanas = datos.siembras
    .map((s) => ({ nombre: nombreSiembra(s), ventana: ventanaCosecha(datos, s, fecha, tiempos) }))
    .filter((x) => x.ventana && x.ventana.hasta >= fecha);
  return proximosMeses(fecha).map((mes) => {
    const cultivosMes = [
      ...new Set(
        ventanas.filter((x) => x.ventana.desde <= mes.hasta && x.ventana.hasta >= mes.desde).map((x) => x.nombre),
      ),
    ];
    return { ...mes, cultivos: cultivosMes, ideas: cultivosMes.length ? [] : ideasPara(datos, mes, fecha, zona) };
  });
}
