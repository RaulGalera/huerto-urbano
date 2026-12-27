import { OTROS_NOMBRES } from './nombres';

const preciosAntiguos = {
  tomate: 2.2,
  lechuga: [1.5, 0.88],
  pimiento: 2.4,
  calabacin: 1.6,
  cebolla: 1.2,
  patata: 1.0,
  zanahoria: 1.1,
  berenjena: 2.0,
  pepino: 1.4,
  'judia verde': 3.5,
  fresa: 4.5,
  espinaca: 3.0,
  acelga: 2.0,
  ajo: 5.0,
  brocoli: 2.5,
  puerro: 2.0,
  haba: 3.0,
  guisante: 4.0,
  rabano: 2.0,
  melon: 1.5,
  sandia: 0.9,
  coliflor: 2.0,
  calabaza: 1.3,
};

export const VERSION_PRECIOS = 4;

export const FUENTES = {
  mercamadrid: { nombre: 'Mercamadrid (Mercasa)', tipo: 'precio mayorista' },
  mapa: { nombre: 'Ministerio de Agricultura', tipo: 'precio en origen' },
  aprox: { nombre: 'Aproximado', tipo: 'no sale en las fuentes oficiales' },
  estimado: { nombre: 'Estimado', tipo: 'pendiente de un precio oficial' },
};

export const preciosReales = {
  tomate: { precio: 2.12, fuente: 'mercamadrid', fecha: '2026-11-24', nota: 'tomate verde' },
  lechuga: { precio: 2.2, fuente: 'mercamadrid', fecha: '2026-11-24', nota: '0,88 la unidad, contando 400 g' },
  pimiento: { precio: 2.76, fuente: 'mercamadrid', fecha: '2026-11-24', nota: 'pimiento verde' },
  cebolla: { precio: 0.6, fuente: 'mercamadrid', fecha: '2026-11-24' },
  patata: { precio: 0.58, fuente: 'mercamadrid', fecha: '2026-11-24' },
  'judia verde': { precio: 5.0, fuente: 'mercamadrid', fecha: '2026-11-24' },
  coliflor: { precio: 1.08, fuente: 'mercamadrid', fecha: '2026-11-24' },
  berenjena: { precio: 1.37, fuente: 'mercamadrid', fecha: '2026-09-11' },
  sandia: { precio: 0.57, fuente: 'mercamadrid', fecha: '2026-09-11' },
  calabacin: { precio: 0.37, fuente: 'mapa', fecha: '2026-10-25' },
  zanahoria: { precio: 0.27, fuente: 'mapa', fecha: '2026-10-25' },
  pepino: { precio: 0.81, fuente: 'mapa', fecha: '2026-10-25' },
  espinaca: { precio: 1.45, fuente: 'mapa', fecha: '2026-10-25' },
  acelga: { precio: 1.67, fuente: 'mapa', fecha: '2026-10-25' },
  ajo: { precio: 1.69, fuente: 'mapa', fecha: '2026-10-25' },
  brocoli: { precio: 0.63, fuente: 'mapa', fecha: '2026-10-25' },
  puerro: { precio: 0.67, fuente: 'mapa', fecha: '2026-10-25' },
  melon: { precio: 0.57, fuente: 'mapa', fecha: '2026-10-25', nota: 'piel de sapo' },
  fresa: { precio: 4.5, fuente: 'aprox' },
  haba: { precio: 3.0, fuente: 'aprox' },
  guisante: { precio: 4.0, fuente: 'aprox' },
  rabano: { precio: 2.0, fuente: 'aprox' },
  calabaza: { precio: 1.3, fuente: 'aprox' },
  remolacha: { precio: 1.2, fuente: 'estimado' },
  col: { precio: 0.9, fuente: 'estimado' },
  lombarda: { precio: 0.8, fuente: 'mercamadrid', fecha: '2026-12-18' },
  'col de bruselas': { precio: 2.5, fuente: 'estimado' },
  kale: { precio: 3.0, fuente: 'estimado' },
  nabo: { precio: 1.0, fuente: 'estimado' },
  colirrabano: { precio: 1.5, fuente: 'estimado' },
  rucula: { precio: 6.0, fuente: 'estimado' },
  'pak choi': { precio: 2.5, fuente: 'estimado' },
  escarola: { precio: 1.28, fuente: 'mercamadrid', fecha: '2026-12-18' },
  achicoria: { precio: 2.0, fuente: 'estimado' },
  canonigo: { precio: 8.0, fuente: 'estimado' },
  alcachofa: { precio: 3.25, fuente: 'mercamadrid', fecha: '2026-12-18' },
  cardo: { precio: 1.8, fuente: 'estimado' },
  apio: { precio: 1.2, fuente: 'estimado' },
  perejil: { precio: 4.0, fuente: 'estimado' },
  cilantro: { precio: 6.0, fuente: 'estimado' },
  hinojo: { precio: 1.5, fuente: 'estimado' },
  chirivia: { precio: 1.8, fuente: 'estimado' },
  albahaca: { precio: 10.0, fuente: 'estimado' },
  borraja: { precio: 2.0, fuente: 'estimado' },
  maiz: { precio: 2.0, fuente: 'estimado' },
  boniato: { precio: 1.3, fuente: 'estimado' },
  garbanzo: { precio: 2.5, fuente: 'estimado' },
  esparrago: { precio: 5.0, fuente: 'estimado' },
  cebollino: { precio: 9.0, fuente: 'estimado' },
  guindilla: { precio: 4.0, fuente: 'estimado' },
};

export const preciosIniciales = Object.fromEntries(Object.entries(preciosReales).map(([k, v]) => [k, v.precio]));

export const configInicial = {
  precioAgua: 2.0,
  impuestos: 0,
  precios: preciosIniciales,
  versionPrecios: VERSION_PRECIOS,
};

export function actualizarPrecios(guardados) {
  const nuevos = { ...guardados };
  Object.keys(preciosReales).forEach((k) => {
    if (nuevos[k] === undefined || [preciosAntiguos[k]].flat().includes(nuevos[k])) nuevos[k] = preciosReales[k].precio;
  });
  return nuevos;
}

export function origenPrecio(cultivo, valor) {
  const r = preciosReales[cultivo];
  if (!r) return null;
  if (Number(valor) !== r.precio) return { aMano: true };
  return { ...r, ...FUENTES[r.fuente] };
}

export function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formas(texto) {
  return [texto, texto.replace(/s$/, ''), texto.replace(/es$/, '')];
}

export function claveEnCatalogo(catalogo, nombre) {
  const opciones = formas(normalizar(nombre));
  const otras = opciones.filter((o) => Object.hasOwn(OTROS_NOMBRES, o)).map((o) => OTROS_NOMBRES[o]);
  const clave = [...opciones, ...otras].find((o) => Object.hasOwn(catalogo, o));
  return clave === undefined ? null : clave;
}

export function buscarEnCatalogo(catalogo, nombre) {
  const clave = claveEnCatalogo(catalogo, nombre);
  return clave === null ? null : catalogo[clave];
}

export function precioDe(config, cultivo) {
  return buscarEnCatalogo(config.precios || {}, cultivo);
}

const CON_ACENTO = {
  'col de bruselas': 'col de Bruselas',
  calabacin: 'calabacín',
  'judia verde': 'judía verde',
  brocoli: 'brócoli',
  rabano: 'rábano',
  melon: 'melón',
  sandia: 'sandía',
  colirrabano: 'colirrábano',
  rucula: 'rúcula',
  canonigo: 'canónigo',
  chirivia: 'chirivía',
  maiz: 'maíz',
  esparrago: 'espárrago',
};

export function nombreCultivo(clave) {
  return CON_ACENTO[clave] || clave;
}
