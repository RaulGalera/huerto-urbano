import { cultivos } from './cultivos';
import { claveCultivoCatalogo, relacion } from './consejos';

export const LADO_MIN = 1;
export const LADO_MAX = 12;

export function planoVacio(filas = 3, columnas = 4) {
  return { filas, columnas, celdas: Array(filas * columnas).fill('') };
}

export function leerPlano(parcela) {
  const p = parcela && parcela.plano;
  if (!p || !Array.isArray(p.celdas) || p.celdas.length !== p.filas * p.columnas) return planoVacio();
  return p;
}

export function cambiarTamano(plano, filas, columnas) {
  const f = Math.min(LADO_MAX, Math.max(LADO_MIN, filas));
  const c = Math.min(LADO_MAX, Math.max(LADO_MIN, columnas));
  const celdas = [];
  for (let i = 0; i < f; i++) {
    for (let j = 0; j < c; j++) {
      celdas.push(i < plano.filas && j < plano.columnas ? plano.celdas[i * plano.columnas + j] : '');
    }
  }
  return { filas: f, columnas: c, celdas };
}

export function ponerCultivo(plano, indice, cultivo) {
  const celdas = [...plano.celdas];
  celdas[indice] = cultivo || '';
  return { ...plano, celdas };
}

export function posicion(plano, indice) {
  return { fila: Math.floor(indice / plano.columnas) + 1, columna: (indice % plano.columnas) + 1 };
}

export function vecinos(plano, indice) {
  const { fila, columna } = posicion(plano, indice);
  const lista = [];
  for (let df = -1; df <= 1; df++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!df && !dc) continue;
      const f = fila - 1 + df;
      const c = columna - 1 + dc;
      if (f >= 0 && f < plano.filas && c >= 0 && c < plano.columnas) lista.push(f * plano.columnas + c);
    }
  }
  return lista;
}

export function moverIndice(plano, indice, tecla) {
  const { fila, columna } = posicion(plano, indice);
  if (tecla === 'ArrowRight' && columna < plano.columnas) return indice + 1;
  if (tecla === 'ArrowLeft' && columna > 1) return indice - 1;
  if (tecla === 'ArrowDown' && fila < plano.filas) return indice + plano.columnas;
  if (tecla === 'ArrowUp' && fila > 1) return indice - plano.columnas;
  if (tecla === 'Home') return indice - (columna - 1);
  if (tecla === 'End') return indice + (plano.columnas - columna);
  return indice;
}

function unicos(lista) {
  return [...new Set(lista)];
}

export function relacionesDe(plano, indice) {
  const propio = plano.celdas[indice];
  const amigas = [];
  const enemigas = [];
  if (!propio) return { amigas, enemigas };
  vecinos(plano, indice).forEach((v) => {
    const otro = plano.celdas[v];
    if (!otro) return;
    const r = relacion(propio, otro);
    if (r === 'amiga') amigas.push(otro);
    if (r === 'enemiga') enemigas.push(otro);
  });
  return { amigas: unicos(amigas), enemigas: unicos(enemigas) };
}

export function conflictos(plano) {
  const lista = [];
  plano.celdas.forEach((a, i) => {
    if (!a) return;
    vecinos(plano, i)
      .filter((j) => j > i && plano.celdas[j] && relacion(a, plano.celdas[j]) === 'enemiga')
      .forEach((j) => lista.push({ a: i, b: j, cultivoA: a, cultivoB: plano.celdas[j] }));
  });
  return lista;
}

export function parejas(plano, tipo = 'enemiga') {
  const vistas = {};
  plano.celdas.forEach((a, i) => {
    if (!a) return;
    vecinos(plano, i)
      .filter((j) => j > i && plano.celdas[j] && relacion(a, plano.celdas[j]) === tipo)
      .forEach((j) => {
        const par = [claveCultivoCatalogo(a), claveCultivoCatalogo(plano.celdas[j])].sort();
        const k = par.join('|');
        if (!vistas[k]) vistas[k] = { cultivos: par, veces: 0 };
        vistas[k].veces++;
      });
  });
  return Object.values(vistas);
}

export function sugerencias(plano, indice) {
  const alrededor = unicos(
    vecinos(plano, indice)
      .map((v) => plano.celdas[v])
      .filter(Boolean),
  );
  const buenas = [];
  const malas = [];
  Object.keys(cultivos).forEach((k) => {
    const rel = alrededor.map((o) => relacion(k, o));
    if (rel.includes('enemiga')) malas.push(k);
    else {
      const puntos = rel.filter((r) => r === 'amiga').length;
      if (puntos) buenas.push({ k, puntos });
    }
  });
  buenas.sort((a, b) => b.puntos - a.puntos || a.k.localeCompare(b.k));
  return { buenas: buenas.map((b) => b.k), malas: malas.sort() };
}

export function cultivosDeParcela(datos, parcelaId, temporada, claveDe) {
  return unicos(
    datos.siembras
      .filter((s) => s.parcelaId === parcelaId && (!temporada || s.temporadaId === temporada.id))
      .map((s) => claveDe(s.cultivo))
      .filter((k) => k && cultivos[k]),
  );
}
