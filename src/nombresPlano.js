import { claveCultivoCatalogo } from './consejos';
import { fichasGuia } from './guia';
import { idioma, t } from './idioma';
import { nombreCultivo } from './precios';

export function crearNombres() {
  const lengua = idioma();
  const mapa = {};
  fichasGuia('todos', 1, lengua).forEach((f) => (mapa[f.clave] = f.nombre));
  return (c) => {
    if (!c) return '';
    const k = claveCultivoCatalogo(c);
    if (!k) return c;
    return lengua === 'en' && mapa[k] ? mapa[k] : nombreCultivo(k);
  };
}

export function unirNombres(nombres) {
  if (nombres.length <= 1) return nombres.join('');
  return nombres.slice(0, -1).join(', ') + ' ' + t('y') + ' ' + nombres[nombres.length - 1];
}
