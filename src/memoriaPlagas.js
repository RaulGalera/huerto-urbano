import { sumarDias } from './cultivos';
import { idioma, t } from './idioma';
import { problemaDe, PROBLEMAS, quedaEnTierra } from './problemas';
import { claveCultivo, leerFecha, verFecha } from './util';

const DIAS_EN_TIERRA = 3 * 365;

export function antecedentes(datos, id, sinId) {
  const iguales = datos.plagas
    .filter((p) => p.id !== sinId && problemaDe(p.problema) === id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const vistos = new Set();
  const funciono = [];
  const fallo = [];
  iguales.forEach((p) => {
    const clave = claveCultivo(p.tratamiento);
    if (!clave || vistos.has(clave) || !['bien', 'regular', 'mal'].includes(p.resultado)) return;
    vistos.add(clave);
    if (p.resultado === 'bien') funciono.push(p.tratamiento.trim());
    if (p.resultado === 'mal') fallo.push(p.tratamiento.trim());
  });
  return { veces: iguales.length, funciono, fallo };
}

export function textoAntecedentes({ veces, funciono, fallo }) {
  if (!veces) return '';
  return [
    t('Ya lo has apuntado') + ' ' + veces + ' ' + t(veces === 1 ? 'vez' : 'veces') + '.',
    funciono.length ? t('Te funcionó:') + ' ' + funciono.join(', ') + '.' : '',
    fallo.length ? t('No te funcionó:') + ' ' + fallo.join(', ') + '.' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function plagaEnTierra(datos, siembra) {
  const fecha = leerFecha(siembra.fecha) || siembra.fecha;
  if (!siembra.parcelaId || !siembra.cultivo || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return null;
  const desde = sumarDias(fecha, -DIAS_EN_TIERRA);
  const encontradas = (datos.plagas || [])
    .filter((p) => p.parcelaId === siembra.parcelaId && p.fecha >= desde && p.fecha <= fecha)
    .filter((p) => !siembra.id || p.siembraId !== siembra.id)
    .map((p) => ({ id: problemaDe(p.problema), fecha: p.fecha }))
    .filter((p) => p.id && quedaEnTierra(p.id, siembra.cultivo))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  return encontradas[0] || null;
}

export function nombreProblema(id) {
  return (PROBLEMAS[id][idioma()] || PROBLEMAS[id].es).nombre;
}

export function textoPlagaEnTierra({ id, fecha }) {
  return (
    t('Cuidado, en esta parcela hubo:') +
    ' ' +
    nombreProblema(id).toLowerCase() +
    ' (' +
    verFecha(fecha) +
    '). ' +
    t('Puede seguir en la tierra. Mejor siémbralo en otra parcela.')
  );
}
