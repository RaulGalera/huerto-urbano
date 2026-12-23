import { infoCultivo, sumarDias } from './cultivos';
import { porId } from './indice';

export const CAUDAL_MANGUERA = 12;
export const LITROS_REGADERA = 10;
export const LITROS_GOTERO = 2;
export const DIAS_SIN_CULTIVO = 3;
export const MAX_DIAS_AUTO = 60;
const DIAS_POR_NIVEL = { alta: 2, media: 3, baja: 5 };

function num(v) {
  if (v === '' || v === undefined || v === null) return null;
  const n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? null : n;
}

export function litrosCalculados(riego, parcela) {
  const p = parcela || {};
  const minutos = num(riego.minutos);
  if (riego.metodo === 'Manguera' && minutos !== null) return minutos * (num(p.caudal) || CAUDAL_MANGUERA);
  if (riego.metodo === 'Regadera' && num(riego.regaderas) !== null)
    return num(riego.regaderas) * (num(p.regadera) || LITROS_REGADERA);
  if (riego.metodo === 'Goteo' && minutos !== null && num(p.goteros))
    return (minutos / 60) * num(p.goteros) * (num(p.litrosGotero) || LITROS_GOTERO);
  return null;
}

export function litrosDe(riego, parcelas) {
  const manual = num(riego.litros);
  if (manual !== null) return manual;
  const parcela = parcelas ? porId(parcelas, riego.parcelaId) : undefined;
  return litrosCalculados(riego, parcela) || 0;
}

export function sumaLitros(riegos, parcelas) {
  return riegos.reduce((a, r) => a + litrosDe(r, parcelas), 0);
}

export function idAuto(parcelaId, fecha) {
  return 'auto-' + String(parcelaId).slice(0, 25) + '-' + fecha.replace(/-/g, '');
}

export function tieneGoteoAuto(parcela) {
  return parcela.goteoAuto === 'si' && Boolean(parcela.goteoDesde) && num(parcela.goteoMinutos) > 0;
}

export function riegosAutomaticos(datos, fecha) {
  const nuevos = [];
  datos.parcelas.filter(tieneGoteoAuto).forEach((p) => {
    const fechas = datos.riegos
      .filter((r) => r.parcelaId === p.id && r.auto === 'si')
      .map((r) => r.fecha)
      .sort();
    const ultima = fechas[fechas.length - 1];
    let desde = p.goteoDesde;
    if (ultima && ultima >= desde) desde = sumarDias(ultima, 1);
    const limite = sumarDias(fecha, 1 - MAX_DIAS_AUTO);
    if (desde < limite) desde = limite;
    for (let d = desde; d <= fecha; d = sumarDias(d, 1)) {
      nuevos.push({
        id: idAuto(p.id, d),
        parcelaId: p.id,
        fecha: d,
        metodo: 'Goteo',
        minutos: num(p.goteoMinutos),
        auto: 'si',
      });
    }
  });
  return nuevos;
}

export function ajusteEpoca(mes) {
  if ([6, 7, 8].includes(mes)) return -1;
  if ([3, 4, 10].includes(mes)) return 1;
  if ([11, 12, 1, 2].includes(mes)) return 2;
  return 0;
}

export function cultivosActivos(datos, parcela, fecha) {
  const temporadas = (datos.temporadas || [])
    .filter((x) => x.inicio <= fecha && (!x.fin || fecha <= x.fin))
    .map((x) => x.id);
  return (datos.siembras || [])
    .filter((s) => s.parcelaId === parcela.id && temporadas.includes(s.temporadaId) && s.fecha <= fecha)
    .map((s) => s.cultivo);
}

export function diasParaRegar(datos, parcela, fecha) {
  const lista = cultivosActivos(datos, parcela, fecha);
  if (!lista.length) return null;
  const base = Math.min(
    ...lista.map((c) => {
      const info = infoCultivo(c);
      return DIAS_POR_NIVEL[(info && info.agua) || 'media'];
    }),
  );
  return Math.max(1, base + ajusteEpoca(Number(fecha.slice(5, 7))));
}

export function metodoUsado(datos, parcelaId) {
  const suyos = datos.riegos.filter((r) => r.metodo && r.auto !== 'si' && (!parcelaId || r.parcelaId === parcelaId));
  const ultimo = suyos.reduce((a, r) => (!a || r.fecha >= a.fecha ? r : a), null);
  return ultimo ? ultimo.metodo : null;
}

export function metodoHabitual(datos, parcelaId) {
  return metodoUsado(datos, parcelaId) || 'Manguera';
}

export function riegoRapido(datos, parcelaId, fecha) {
  return { parcelaId, fecha, litros: '', metodo: metodoHabitual(datos, parcelaId) };
}
