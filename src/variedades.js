import { claveCultivoCatalogo } from './consejos';
import { claveCultivo } from './util';
import { t } from './idioma';

const MAX_SUGERIDAS = 6;

function clave(cultivo) {
  return claveCultivoCatalogo(cultivo) || claveCultivo(cultivo);
}

export function sugerirVariedades(siembras, cultivo, semillas = []) {
  const titulo = t(semillas.length ? 'Tus variedades' : 'Variedades que ya has sembrado');
  if (!cultivo || !cultivo.trim()) return { titulo, opciones: [], sinIcono: true };
  const vistas = new Map();
  [...semillas, ...[...siembras].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))]
    .filter((s) => s.variedad && clave(s.cultivo) === clave(cultivo))
    .forEach((s) => {
      const k = claveCultivo(s.variedad);
      if (!vistas.has(k)) vistas.set(k, s.variedad.trim());
    });
  const opciones = [...vistas].slice(0, MAX_SUGERIDAS).map(([k, texto]) => ({ clave: k, texto }));
  return { titulo, opciones, sinIcono: true };
}
