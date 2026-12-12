import { buscarEnCatalogo } from './precios';
import { infoCultivo } from './cultivos';

const PROPIOS = {
  tomate: { icono: 'fruit-cherries', color: '#e0503f' },
  fresa: { icono: 'fruit-cherries', color: '#e34d6f' },
  pimiento: { icono: 'chili-mild', color: '#d84a2b' },
  berenjena: { icono: 'fruit-pear', color: '#8a4fb5' },
  zanahoria: { icono: 'carrot', color: '#ef8a1f' },
  rabano: { icono: 'carrot', color: '#d6457a' },
  patata: { icono: 'egg', color: '#b8894a' },
  calabaza: { icono: 'pumpkin', color: '#e8871e' },
  maiz: { icono: 'corn', color: '#d9a400' },
  sandia: { icono: 'fruit-watermelon', color: '#3f9a4a' },
  melon: { icono: 'fruit-watermelon', color: '#9bb53a' },
  lechuga: { icono: 'leaf', color: '#5fae3d' },
};

const FAMILIAS = {
  solanáceas: { icono: 'fruit-cherries', color: '#e0503f' },
  cucurbitáceas: { icono: 'fruit-watermelon', color: '#3f9a4a' },
  aliáceas: { icono: 'leek', color: '#9a6fb8' },
  umbelíferas: { icono: 'carrot', color: '#ef8a1f' },
  leguminosas: { icono: 'peanut', color: '#7f9a3a' },
  rosáceas: { icono: 'fruit-cherries', color: '#e34d6f' },
  crucíferas: { icono: 'tree', color: '#3f8f5a' },
  quenopodiáceas: { icono: 'leaf', color: '#4b9a4b' },
  compuestas: { icono: 'leaf', color: '#5fae3d' },
};

const GENERICO = { icono: 'sprout', color: '#4f9a4f' };

export function iconoCultivo(nombre) {
  if (!nombre) return GENERICO;
  const propio = buscarEnCatalogo(PROPIOS, nombre);
  if (propio) return propio;
  const info = infoCultivo(nombre);
  return (info && FAMILIAS[info.familia]) || GENERICO;
}
