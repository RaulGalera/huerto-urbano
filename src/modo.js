export function esModoSencillo(usuario) {
  return !usuario || usuario.modo !== 'completo';
}

export function textoDe(usuario) {
  if (usuario && usuario.texto) return usuario.texto;
  return esModoSencillo(usuario) ? 'grande' : 'normal';
}

export const ICONOS = {
  inicio: 'home',
  resumen: 'home',
  parcelas: 'grid',
  siembras: 'leaf',
  riegos: 'water',
  cosechas: 'basket',
  temporadas: 'calendar',
  plagas: 'bug',
  semillas: 'file-tray-full',
  estadisticas: 'stats-chart',
  plano: 'apps',
  calendario: 'calendar-number',
  cantidades: 'calculator',
  diario: 'journal',
  etiquetas: 'qr-code',
  guia: 'book',
  ods: 'earth',
  compartir: 'people',
  cuenta: 'person-circle',
  modo: 'options',
  mas: 'ellipsis-horizontal-circle',
};

export const PESTANAS_COMPLETO = [
  { clave: 'resumen', texto: 'Inicio', icono: ICONOS.resumen },
  { clave: 'parcelas', texto: 'Parcelas', icono: ICONOS.parcelas },
  { clave: 'siembras', texto: 'Siembras', icono: ICONOS.siembras },
  { clave: 'riegos', texto: 'Riegos', icono: ICONOS.riegos },
  { clave: 'cosechas', texto: 'Cosechas', icono: ICONOS.cosechas },
  { clave: 'mas', texto: 'Más', icono: ICONOS.mas },
];

export const PESTANAS_SENCILLO = [
  { clave: 'inicio', texto: 'Inicio', icono: ICONOS.inicio },
  { clave: 'siembras', texto: 'Siembras', icono: ICONOS.siembras },
  { clave: 'riegos', texto: 'Riegos', icono: ICONOS.riegos },
  { clave: 'cosechas', texto: 'Cosechas', icono: ICONOS.cosechas },
  { clave: 'mas', texto: 'Más', icono: ICONOS.mas },
];

export function pestanaMarcada(pestanas, actual) {
  return pestanas.some((p) => p.clave === actual) ? actual : 'mas';
}
