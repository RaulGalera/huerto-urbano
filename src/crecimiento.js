import { diasHastaCosecha, estadoSiembra, infoCultivo } from './cultivos';
import { claveEnCatalogo } from './precios';

export const FASES = ['semilla', 'brote', 'planta', 'casi', 'lista'];

const TEXTOS = { semilla: 'Semilla', brote: 'Brote', planta: 'Planta', casi: 'Casi lista', lista: 'Lista' };

export function textoFase(fase) {
  return TEXTOS[fase];
}

function faseDe(avance) {
  if (avance >= 1) return 'lista';
  if (avance >= 0.75) return 'casi';
  if (avance >= 0.4) return 'planta';
  if (avance >= 0.12) return 'brote';
  return 'semilla';
}

export function crecimiento(siembra, cosechas, hoy, tiempos) {
  const estado = estadoSiembra(siembra, cosechas, hoy, tiempos);
  if (!estado) return { fase: 'planta', avance: null };
  if (estado.cosechada) return { fase: 'lista', avance: 1 };
  const dias = diasHastaCosecha(siembra, tiempos);
  const avance = Math.min(1, Math.max(0, 1 - estado.faltan / dias));
  return { fase: faseDe(avance), avance };
}

const RAIZ = { zanahoria: 1, rabano: 1, patata: 1, cebolla: 1, ajo: 1, puerro: 1, remolacha: 1, nabo: 1, boniato: 1 };
const HOJA = {
  lechuga: 1,
  espinaca: 1,
  acelga: 1,
  kale: 1,
  rucula: 1,
  'pak choi': 1,
  borraja: 1,
  perejil: 1,
  cilantro: 1,
  apio: 1,
};
const FORMAS = {
  solanáceas: 'mata',
  rosáceas: 'mata',
  cucurbitáceas: 'rastrera',
  leguminosas: 'trepadora',
  crucíferas: 'cabeza',
  compuestas: 'hoja',
  quenopodiáceas: 'hoja',
  aliáceas: 'raiz',
  umbelíferas: 'raiz',
  valerianáceas: 'hoja',
  boragináceas: 'hoja',
  convolvuláceas: 'raiz',
  asparagáceas: 'raiz',
};

export function formaDe(cultivo) {
  if (claveEnCatalogo(RAIZ, cultivo || '')) return 'raiz';
  if (claveEnCatalogo(HOJA, cultivo || '')) return 'hoja';
  const info = infoCultivo(cultivo || '');
  return (info && FORMAS[info.familia]) || 'mata';
}
