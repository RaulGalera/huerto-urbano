import { cultivos, fechaCosecha, infoCultivo, sumarDias } from './cultivos';
import { epocaSiembra, zonaDe } from './clima';
import { claveCultivoCatalogo } from './consejos';
import { FICHAS } from './guia';

export const MAX_PERSONAS = 12;
export const MAX_PLANTAS = 500;
const ENTRE_FILAS = 25;
const DIAS_SIN_COGER = 30;

export const RENDIMIENTO = {
  acelga: { plantas: 3, kilos: 2.5 },
  ajo: { plantas: 10, kilos: 1.5 },
  albahaca: { plantas: 2, kilos: 1 },
  apio: { plantas: 5, kilos: 1.5 },
  berenjena: { plantas: 2, kilos: 2 },
  boniato: { plantas: 5, kilos: 1.5 },
  brocoli: { plantas: 3, kilos: 3 },
  calabacin: { plantas: 1, kilos: 2.5 },
  calabaza: { plantas: 1, kilos: 2 },
  cebolla: { plantas: 15, kilos: 4 },
  col: { plantas: 4, kilos: 2 },
  coliflor: { plantas: 2, kilos: 3 },
  escarola: { plantas: 3, kilos: 3 },
  espinaca: { plantas: 15, kilos: 1.5 },
  fresa: { plantas: 8, kilos: 2 },
  guisante: { plantas: 30, kilos: 1 },
  haba: { plantas: 8, kilos: 1.5 },
  hinojo: { plantas: 4, kilos: 2.5 },
  'judia verde': { plantas: 8, kilos: 1.5 },
  lechuga: { plantas: 8, kilos: 3 },
  melon: { plantas: 2, kilos: 3 },
  patata: { plantas: 10, kilos: 3 },
  pepino: { plantas: 2, kilos: 3 },
  perejil: { plantas: 2, kilos: 2 },
  pimiento: { plantas: 3, kilos: 1.75 },
  puerro: { plantas: 14, kilos: 3 },
  rabano: { plantas: 15, kilos: 2 },
  remolacha: { plantas: 8, kilos: 2.5 },
  sandia: { plantas: 2, kilos: 3 },
  tomate: { plantas: 3, kilos: 4.5 },
  zanahoria: { plantas: 30, kilos: 2.5 },
};

export function metrosPorPlanta(clave) {
  const { distancia } = FICHAS[clave];
  return (distancia * Math.max(distancia, ENTRE_FILAS)) / 10000;
}

export function plantasPara(clave, personas) {
  return Math.min(MAX_PLANTAS, Math.ceil(RENDIMIENTO[clave].plantas * personas));
}

export function calcularCultivo(clave, plantas) {
  const metros = plantas * metrosPorPlanta(clave);
  return { clave, plantas, metros, kilos: metros * RENDIMIENTO[clave].kilos };
}

export function calcularPlan(elegidos, personas, cambios = {}) {
  const filas = elegidos.map((clave) =>
    calcularCultivo(clave, cambios[clave] === undefined ? plantasPara(clave, personas) : cambios[clave]),
  );
  const sumar = (campo) => filas.reduce((a, f) => a + f[campo], 0);
  return { filas, metros: sumar('metros'), kilos: sumar('kilos') };
}

function numero(v) {
  const n = Number(String(v === undefined || v === null ? '' : v).replace(',', '.'));
  return isNaN(n) ? 0 : n;
}

function sigueEnLaTierra(siembra, cosechas, fecha) {
  const cogidas = cosechas.filter((c) => c.siembraId === siembra.id && c.fecha).map((c) => c.fecha);
  if (cogidas.length) return sumarDias(cogidas.sort()[cogidas.length - 1], DIAS_SIN_COGER) >= fecha;
  return sumarDias(fechaCosecha(siembra), infoCultivo(siembra.cultivo).dias) >= fecha;
}

export function espacioDelHuerto(datos, fecha) {
  const total = datos.parcelas.reduce((a, p) => a + numero(p.metros), 0);
  const ocupado = datos.siembras.reduce((a, s) => {
    const clave = claveCultivoCatalogo(s.cultivo || '');
    if (!clave || !numero(s.cantidad) || s.fecha > fecha) return a;
    if (sigueEnLaTierra(s, datos.cosechas, fecha)) return a + numero(s.cantidad) * metrosPorPlanta(clave);
    return a;
  }, 0);
  return { total, ocupado: Math.min(total, ocupado), libre: Math.max(0, total - ocupado) };
}

export function cultivosParaCalcular(datos, fecha, soloAhora) {
  const zona = zonaDe(datos.ajustes);
  return Object.keys(RENDIMIENTO)
    .map((clave) => ({ clave, epoca: epocaSiembra(cultivos[clave], fecha, zona) }))
    .filter((x) => !soloAhora || x.epoca.enEpoca);
}
