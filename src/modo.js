export function esModoSencillo(usuario) {
  return !usuario || usuario.modo !== 'completo';
}

export function textoDe(usuario) {
  if (usuario && usuario.texto) return usuario.texto;
  return esModoSencillo(usuario) ? 'grande' : 'normal';
}

export const PESTANAS_COMPLETO = [
  { clave: 'resumen', texto: 'Inicio', icono: 'home' },
  { clave: 'parcelas', texto: 'Parcelas', icono: 'grid' },
  { clave: 'siembras', texto: 'Siembras', icono: 'leaf' },
  { clave: 'riegos', texto: 'Riegos', icono: 'water' },
  { clave: 'cosechas', texto: 'Cosechas', icono: 'basket' },
  { clave: 'temporadas', texto: 'Temp.', largo: 'Temporadas', icono: 'calendar' },
];

export const PESTANAS_SENCILLO = [
  { clave: 'inicio', texto: 'Inicio', icono: 'home' },
  { clave: 'riegos', texto: 'Riegos', icono: 'water' },
  { clave: 'siembras', texto: 'Siembras', icono: 'leaf' },
  { clave: 'cosechas', texto: 'Cosechas', icono: 'basket' },
  { clave: 'mas', texto: 'Más', icono: 'ellipsis-horizontal-circle' },
];

export function pestanaMarcada(pestanas, actual) {
  return pestanas.some((p) => p.clave === actual) ? actual : 'mas';
}
