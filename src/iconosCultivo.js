import { buscarEnCatalogo } from './precios';
import { infoCultivo } from './cultivos';

const IMAGENES = {
  tomate: require('../assets/cultivos/tomato.png'),
  pimiento: require('../assets/cultivos/bell-pepper.png'),
  berenjena: require('../assets/cultivos/eggplant.png'),
  patata: require('../assets/cultivos/potato.png'),
  zanahoria: require('../assets/cultivos/carrot.png'),
  pepino: require('../assets/cultivos/cucumber.png'),
  maiz: require('../assets/cultivos/ear-of-corn.png'),
  fresa: require('../assets/cultivos/strawberry.png'),
  melon: require('../assets/cultivos/melon.png'),
  sandia: require('../assets/cultivos/watermelon.png'),
  ajo: require('../assets/cultivos/garlic.png'),
  cebolla: require('../assets/cultivos/onion.png'),
  hoja: require('../assets/cultivos/leafy-green.png'),
  brocoli: require('../assets/cultivos/broccoli.png'),
  vaina: require('../assets/cultivos/pea-pod.png'),
  judias: require('../assets/cultivos/beans.png'),
  hierba: require('../assets/cultivos/herb.png'),
  brote: require('../assets/cultivos/seedling.png'),
};

export const IMAGEN_FUEGO = require('../assets/cultivos/fuego.png');

const PROPIOS = {
  tomate: { imagen: 'tomate', icono: 'fruit-cherries', color: '#e0503f' },
  fresa: { imagen: 'fresa', icono: 'fruit-cherries', color: '#e34d6f' },
  pimiento: { imagen: 'pimiento', icono: 'chili-mild', color: '#4f9d45' },
  berenjena: { imagen: 'berenjena', icono: 'fruit-pear', color: '#8a4fb5' },
  zanahoria: { imagen: 'zanahoria', icono: 'carrot', color: '#ef8a1f' },
  rabano: { dibujo: 'rabano', icono: 'carrot', color: '#d6457a' },
  patata: { imagen: 'patata', icono: 'egg', color: '#b8894a' },
  calabaza: { dibujo: 'calabaza', icono: 'pumpkin', color: '#e8871e' },
  maiz: { imagen: 'maiz', icono: 'corn', color: '#d9a400' },
  sandia: { imagen: 'sandia', icono: 'fruit-watermelon', color: '#3f9a4a' },
  melon: { imagen: 'melon', icono: 'fruit-watermelon', color: '#9bb53a' },
  pepino: { imagen: 'pepino', icono: 'fruit-watermelon', color: '#3f9a4a' },
  calabacin: { dibujo: 'calabacin', icono: 'fruit-watermelon', color: '#3f9a4a' },
  lechuga: { imagen: 'hoja', icono: 'leaf', color: '#5fae3d' },
  espinaca: { imagen: 'hoja', icono: 'leaf', color: '#4b9a4b' },
  acelga: { imagen: 'hoja', icono: 'leaf', color: '#4b9a4b' },
  ajo: { imagen: 'ajo', icono: 'leek', color: '#9a6fb8' },
  cebolla: { imagen: 'cebolla', icono: 'leek', color: '#9a6fb8' },
  puerro: { dibujo: 'puerro', icono: 'leek', color: '#5fae3d' },
  brocoli: { imagen: 'brocoli', icono: 'tree', color: '#3f8f5a' },
  coliflor: { dibujo: 'coliflor', icono: 'tree', color: '#b59a4a' },
  'judia verde': { imagen: 'vaina', icono: 'peanut', color: '#7f9a3a' },
  guisante: { imagen: 'vaina', icono: 'peanut', color: '#7f9a3a' },
  haba: { imagen: 'judias', icono: 'peanut', color: '#7f9a3a' },
  albahaca: { imagen: 'hierba', icono: 'leaf', color: '#5fae3d' },
  perejil: { imagen: 'hierba', icono: 'leaf', color: '#5fae3d' },
  remolacha: { dibujo: 'remolacha', icono: 'carrot', color: '#a3245a' },
  col: { dibujo: 'col', icono: 'leaf', color: '#5fae3d' },
  lombarda: { dibujo: 'lombarda', icono: 'leaf', color: '#8a4f9e' },
  'col de bruselas': { dibujo: 'bruselas', icono: 'leaf', color: '#5fae3d' },
  kale: { imagen: 'hoja', icono: 'leaf', color: '#3f8f5a' },
  nabo: { dibujo: 'nabo', icono: 'carrot', color: '#b45fa0' },
  colirrabano: { dibujo: 'colirrabano', icono: 'leaf', color: '#7fb35a' },
  rucula: { imagen: 'hierba', icono: 'leaf', color: '#4b9a4b' },
  'pak choi': { imagen: 'hoja', icono: 'leaf', color: '#5fae3d' },
  alcachofa: { dibujo: 'alcachofa', icono: 'leaf', color: '#6f9a55' },
  cardo: { dibujo: 'cardo', icono: 'leaf', color: '#8fae7a' },
  apio: { dibujo: 'tallos', icono: 'leaf', color: '#7fb35a' },
  cilantro: { imagen: 'hierba', icono: 'leaf', color: '#5fae3d' },
  hinojo: { dibujo: 'hinojo', icono: 'leaf', color: '#9cc27a' },
  chirivia: { dibujo: 'chirivia', icono: 'carrot', color: '#c9a85a' },
  borraja: { imagen: 'hoja', icono: 'leaf', color: '#5b7fc4' },
  boniato: { dibujo: 'boniato', icono: 'carrot', color: '#c2583a' },
  garbanzo: { dibujo: 'garbanzo', icono: 'peanut', color: '#c9a05a' },
  esparrago: { dibujo: 'esparrago', icono: 'sprout', color: '#5f9a45' },
  cebollino: { dibujo: 'cebollino', icono: 'leek', color: '#4b9d47' },
  guindilla: { dibujo: 'guindilla', icono: 'chili-mild', color: '#d6362c' },
};

const FAMILIAS = {
  solanáceas: { imagen: 'tomate', icono: 'fruit-cherries', color: '#e0503f' },
  cucurbitáceas: { imagen: 'pepino', icono: 'fruit-watermelon', color: '#3f9a4a' },
  aliáceas: { imagen: 'cebolla', icono: 'leek', color: '#9a6fb8' },
  umbelíferas: { imagen: 'zanahoria', icono: 'carrot', color: '#ef8a1f' },
  leguminosas: { imagen: 'vaina', icono: 'peanut', color: '#7f9a3a' },
  rosáceas: { imagen: 'fresa', icono: 'fruit-cherries', color: '#e34d6f' },
  crucíferas: { imagen: 'brocoli', icono: 'tree', color: '#3f8f5a' },
  quenopodiáceas: { imagen: 'hoja', icono: 'leaf', color: '#4b9a4b' },
  compuestas: { imagen: 'hoja', icono: 'leaf', color: '#5fae3d' },
  valerianáceas: { imagen: 'hoja', icono: 'leaf', color: '#4b9a4b' },
};

const GENERICO = { imagen: 'brote', icono: 'sprout', color: '#4f9a4f' };

export function imagenCultivo(clave) {
  return (clave && IMAGENES[clave]) || null;
}

export function iconoCultivo(nombre) {
  if (!nombre) return GENERICO;
  const propio = buscarEnCatalogo(PROPIOS, nombre);
  if (propio) return propio;
  const info = infoCultivo(nombre);
  return (info && FAMILIAS[info.familia]) || GENERICO;
}
