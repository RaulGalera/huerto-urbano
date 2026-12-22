import { fechaLarga, fechaLocal } from './util';
import { idioma, t } from './idioma';

function diaAntes(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return fechaLocal(new Date(a, m - 1, d - 1));
}

export function tituloDia(iso, hoy = fechaLocal()) {
  const larga = fechaLarga(iso);
  if (!larga) return t('Sin fecha');
  const cerca = iso === hoy ? 'Hoy' : iso === diaAntes(hoy) ? 'Ayer' : '';
  if (cerca) return t(cerca) + larga.slice(larga.indexOf(','));
  const anio = iso.slice(0, 4);
  return anio === hoy.slice(0, 4) ? larga : larga + (idioma() === 'en' ? ', ' : ' de ') + anio;
}

export function tituloMes(iso) {
  const larga = fechaLarga(iso);
  if (!larga) return t('Sin fecha');
  const mes = idioma() === 'en' ? larga.split(' ')[1] : larga.split(' de ')[1];
  return mes.charAt(0).toUpperCase() + mes.slice(1) + (idioma() === 'en' ? ' ' : ' de ') + iso.slice(0, 4);
}

export function hacerFilas(items, columnas, titulo) {
  const filas = [];
  let grupo = null;
  let abierta = null;
  items.forEach((x) => {
    const clave = titulo ? titulo(x) : null;
    if (titulo && clave !== grupo) {
      grupo = clave;
      abierta = null;
      filas.push({ id: 'grupo-' + clave, titulo: clave });
    }
    if (!abierta || abierta.items.length === columnas) {
      abierta = { id: x.id, items: [] };
      filas.push(abierta);
    }
    abierta.items.push(x);
  });
  return filas;
}
