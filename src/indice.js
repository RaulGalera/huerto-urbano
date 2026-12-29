const ids = new WeakMap();
const grupos = new WeakMap();
const NADA = [];

export function porId(lista, id) {
  let mapa = ids.get(lista);
  if (!mapa) {
    mapa = new Map();
    lista.forEach((x) => mapa.has(x.id) || mapa.set(x.id, x));
    ids.set(lista, mapa);
  }
  return mapa.get(id);
}

export function delGrupo(lista, campo, id) {
  if (!grupos.has(lista)) grupos.set(lista, {});
  const hechos = grupos.get(lista);
  if (!hechos[campo]) {
    const mapa = new Map();
    lista.forEach((x) => {
      if (mapa.has(x[campo])) mapa.get(x[campo]).push(x);
      else mapa.set(x[campo], [x]);
    });
    hechos[campo] = mapa;
  }
  return hechos[campo].get(id) || NADA;
}

export function recordar(calcular) {
  let previos = null;
  let resultado;
  return (...datos) => {
    const mismos = previos && previos.length === datos.length && previos.every((x, i) => x === datos[i]);
    if (!mismos) {
      resultado = calcular(...datos);
      previos = datos;
    }
    return resultado;
  };
}
