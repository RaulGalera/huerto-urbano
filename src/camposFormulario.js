import { leerFecha, leerNumero, verFecha } from './util';
import { t } from './idioma';
import { AVISO_CODIGO, pareceCodigo } from './seguro';

export function prepararInicial(campos, inicial) {
  const v = { ...inicial };
  campos.forEach((c) => {
    if ((v[c.clave] === undefined || v[c.clave] === null) && c.defecto !== undefined) v[c.clave] = c.defecto;
    if (c.tipo === 'fecha') v[c.clave] = verFecha(v[c.clave]);
    if (c.tipo === 'numero' && v[c.clave] !== undefined && v[c.clave] !== '')
      v[c.clave] = String(v[c.clave]).replace('.', ',');
  });
  return v;
}

function estaVacio(v) {
  return v === undefined || v === null || String(v).trim() === '';
}

export function vaPlegado(campo, valores, sencillo) {
  if (campo.raro) return true;
  if (!sencillo) return false;
  return typeof campo.extra === 'function' ? campo.extra(valores) : Boolean(campo.extra);
}

export function tieneExtras(campos, valores) {
  return campos.some((c) => !estaVacio(valores[c.clave]) && valores[c.clave] !== c.defecto);
}

export function camposVisibles(campos, valores) {
  return campos.filter((c) => !c.visible || c.visible(valores));
}

export function revisarCampos(campos, valores) {
  const limpio = { ...valores };
  const visibles = camposVisibles(campos, valores);
  campos.forEach((c) => {
    if (!visibles.some((x) => x.clave === c.clave)) delete limpio[c.clave];
  });
  for (const c of visibles) {
    const v = valores[c.clave];
    const vacio = estaVacio(v);
    if (c.obligatorio && vacio) {
      return { clave: c.clave, texto: t('Falta rellenar:') + ' ' + c.etiqueta };
    }
    if (vacio) continue;
    if (typeof v === 'string' && pareceCodigo(v)) {
      return { clave: c.clave, texto: c.etiqueta + ' ' + t(AVISO_CODIGO) };
    }
    if (c.tipo === 'numero') {
      const n = leerNumero(v);
      if (n === null || n < 0) {
        return { clave: c.clave, texto: c.etiqueta + ' ' + t('tiene que ser un número') };
      }
      limpio[c.clave] = n;
    }
    if (c.tipo === 'fecha') {
      const f = leerFecha(v);
      if (!f) {
        return { clave: c.clave, texto: c.etiqueta + ' ' + t('tiene que ser una fecha DD/MM/AAAA') };
      }
      limpio[c.clave] = f;
    }
  }
  return { limpio };
}
