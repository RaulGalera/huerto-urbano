import { diasPrevistos, tandaDe } from './diasCosecha';
import { claveCultivo } from './util';

export const MINIMO_VECES = 2;
const MAX_DIAS = 800;
const MIN_DIAS = 5;
const MARGEN = 2;

function dias(desde, hasta) {
  return Math.round((Date.parse(hasta + 'T00:00:00Z') - Date.parse(desde + 'T00:00:00Z')) / 86400000);
}

function mediana(lista) {
  const orden = [...lista].sort((a, b) => a - b);
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[medio] : Math.round((orden[medio - 1] + orden[medio]) / 2);
}

function claves(siembra, catalogo, claveDe) {
  const clave = claveDe(siembra.cultivo);
  const cultivo = clave || claveCultivo(siembra.cultivo);
  const tanda = tandaDe(clave ? catalogo[clave] : null, siembra);
  const variedad = claveCultivo(siembra.variedad);
  return variedad ? [cultivo + '|' + variedad + tanda, cultivo + tanda] : [cultivo + tanda];
}

export function calcularTiempos(datos, catalogo, claveDe) {
  const primeras = new Map();
  datos.cosechas.forEach((c) => {
    if (!c.fecha) return;
    const antes = primeras.get(c.siembraId);
    if (!antes || c.fecha < antes) primeras.set(c.siembraId, c.fecha);
  });
  const muestras = Object.create(null);
  datos.siembras.forEach((s) => {
    if (!s.fecha || !primeras.has(s.id)) return;
    const d = dias(s.fecha, primeras.get(s.id));
    const info = catalogo[claveDe(s.cultivo)];
    const minimo = info ? diasPrevistos(info, s) / MARGEN : MIN_DIAS;
    const maximo = info ? diasPrevistos(info, s) * MARGEN : MAX_DIAS;
    if (d < minimo || d > maximo) return;
    claves(s, catalogo, claveDe).forEach((k) => (muestras[k] = [...(muestras[k] || []), d]));
  });
  return Object.fromEntries(
    Object.entries(muestras)
      .filter(([, lista]) => lista.length >= MINIMO_VECES)
      .map(([k, lista]) => [k, { dias: mediana(lista), veces: lista.length }]),
  );
}

export function tiempoDe(siembra, tiempos, catalogo, claveDe) {
  if (!tiempos) return null;
  const clave = claves(siembra, catalogo, claveDe).find((k) => Object.hasOwn(tiempos, k));
  return clave ? tiempos[clave] : null;
}
