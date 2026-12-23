import { sumarDias } from './cultivos';
import { t } from './idioma';
import { buscarEnCatalogo } from './precios';
import { fechaCorta } from './util';

export const COCINADO = 'cocinado';

export const CONSERVAR = {
  tomate: { sitio: 'fresco', dias: 5, congelar: COCINADO },
  lechuga: { sitio: 'nevera', dias: 7, congelar: null },
  pimiento: { sitio: 'nevera', dias: 10, congelar: 2 },
  calabacin: { sitio: 'nevera', dias: 4, congelar: 3 },
  cebolla: { sitio: 'fresco', dias: 30, congelar: 3 },
  patata: { sitio: 'fresco', dias: 30, congelar: null },
  zanahoria: { sitio: 'nevera', dias: 14, congelar: 2 },
  berenjena: { sitio: 'nevera', dias: 4, congelar: 4 },
  pepino: { sitio: 'nevera', dias: 7, congelar: null },
  'judia verde': { sitio: 'nevera', dias: 5, congelar: 3 },
  fresa: { sitio: 'nevera', dias: 3, congelar: 0 },
  espinaca: { sitio: 'nevera', dias: 5, congelar: 2 },
  acelga: { sitio: 'nevera', dias: 3, congelar: 2 },
  ajo: { sitio: 'fresco', dias: 60, congelar: null },
  brocoli: { sitio: 'nevera', dias: 5, congelar: 3 },
  puerro: { sitio: 'nevera', dias: 14, congelar: 2 },
  haba: { sitio: 'nevera', dias: 3, congelar: 3 },
  guisante: { sitio: 'nevera', dias: 3, congelar: 2 },
  rabano: { sitio: 'nevera', dias: 14, congelar: null },
  melon: { sitio: 'nevera', dias: 7, congelar: null },
  sandia: { sitio: 'fresco', dias: 14, congelar: null },
  coliflor: { sitio: 'nevera', dias: 7, congelar: 3 },
  calabaza: { sitio: 'fresco', dias: 60, congelar: COCINADO },
  remolacha: { sitio: 'nevera', dias: 14, congelar: COCINADO },
  col: { sitio: 'nevera', dias: 14, congelar: 2 },
  lombarda: { sitio: 'nevera', dias: 14, congelar: 2 },
  'col de bruselas': { sitio: 'nevera', dias: 7, congelar: 4 },
  kale: { sitio: 'nevera', dias: 5, congelar: 2 },
  nabo: { sitio: 'nevera', dias: 14, congelar: 2 },
  colirrabano: { sitio: 'nevera', dias: 14, congelar: 1 },
  rucula: { sitio: 'nevera', dias: 3, congelar: null },
  'pak choi': { sitio: 'nevera', dias: 4, congelar: 2 },
  escarola: { sitio: 'nevera', dias: 7, congelar: null },
  achicoria: { sitio: 'nevera', dias: 14, congelar: null },
  canonigo: { sitio: 'nevera', dias: 3, congelar: null },
  alcachofa: { sitio: 'nevera', dias: 7, congelar: 7 },
  cardo: { sitio: 'nevera', dias: 7, congelar: 3 },
  apio: { sitio: 'nevera', dias: 14, congelar: 3 },
  perejil: { sitio: 'nevera', dias: 3, congelar: 0 },
  cilantro: { sitio: 'nevera', dias: 3, congelar: 0 },
  hinojo: { sitio: 'nevera', dias: 5, congelar: null },
  chirivia: { sitio: 'nevera', dias: 14, congelar: 2 },
  albahaca: { sitio: 'fresco', dias: 5, congelar: 0 },
  borraja: { sitio: 'nevera', dias: 3, congelar: 2 },
  maiz: { sitio: 'nevera', dias: 3, congelar: 4 },
  boniato: { sitio: 'fresco', dias: 14, congelar: COCINADO },
  esparrago: { sitio: 'nevera', dias: 3, congelar: 3 },
  cebollino: { sitio: 'nevera', dias: 3, congelar: 0 },
  guindilla: { sitio: 'nevera', dias: 14, congelar: 2 },
};

export function conservarDe(cultivo) {
  return buscarEnCatalogo(CONSERVAR, cultivo || '');
}

export function textoAguante(info) {
  const sitio = t(info.sitio === 'nevera' ? 'En la nevera aguanta unos' : 'En un sitio fresco y seco aguanta unos');
  return sitio + ' ' + info.dias + ' ' + t('días') + '.';
}

export function textoCongelar(info) {
  if (info.congelar === null) return t('No queda bien congelado: mejor en fresco.');
  if (info.congelar === COCINADO) return t('Para congelarlo, cocínalo antes.');
  if (info.congelar === 0) return t('Se puede congelar tal cual, lavado y seco.');
  return (
    t('Para congelarlo, hiérvelo antes') +
    ' ' +
    info.congelar +
    ' ' +
    t(info.congelar === 1 ? 'minuto' : 'minutos') +
    ' ' +
    t('y enfríalo en agua con hielo.')
  );
}

export function textoConservar(cultivo) {
  const info = conservarDe(cultivo);
  return info ? textoAguante(info) + ' ' + textoCongelar(info) : '';
}

export function gastarAntes(cosecha, cultivo, hoy) {
  const info = cosecha.destino === 'venta' || !cosecha.fecha ? null : conservarDe(cultivo);
  if (!info) return null;
  const limite = sumarDias(cosecha.fecha, info.dias);
  return limite >= hoy ? limite : null;
}

export function textoGastar(cosecha, cultivo, hoy) {
  const limite = gastarAntes(cosecha, cultivo, hoy);
  return limite ? t('Mejor gastarlo antes del') + ' ' + fechaCorta(limite) : '';
}
