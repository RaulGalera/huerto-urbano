import { idioma, t } from './idioma';
import { porId } from './indice';

export function mayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaLocal(d = new Date()) {
  const dos = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
}

export function nombrePor(lista, id, campo = 'nombre') {
  const x = porId(lista, id);
  return x ? x[campo] : t('Sin asignar');
}

export function ordenarPorFecha(lista, campo = 'fecha') {
  return [...lista].sort((a, b) => {
    const x = String(a[campo]);
    const y = String(b[campo]);
    return x === y ? 0 : x < y ? 1 : -1;
  });
}

export function verFecha(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [a, m, d] = iso.split('-');
  return d + '/' + m + '/' + a;
}

const DIAS = {
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const MESES = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

const largas = { es: new Map(), en: new Map() };

export function fechaLarga(iso) {
  const hechas = largas[idioma()];
  if (!hechas.has(iso)) hechas.set(iso, escribirFecha(iso));
  return hechas.get(iso);
}

function escribirFecha(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [a, m, d] = iso.split('-').map(Number);
  const dia = new Date(a, m - 1, d).getDay();
  if (idioma() === 'en') return DIAS.en[dia] + ', ' + MESES.en[m - 1] + ' ' + d;
  const texto = DIAS.es[dia] + ', ' + d + ' de ' + MESES.es[m - 1];
  return mayuscula(texto);
}

export function fechaCorta(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return idioma() === 'en' ? MESES.en[m - 1] + ' ' + d : d + ' de ' + MESES.es[m - 1];
}

export function leerFecha(texto) {
  const r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(texto).trim());
  if (!r) return null;
  const d = Number(r[1]);
  const m = Number(r[2]);
  const a = Number(r[3]);
  const f = new Date(Date.UTC(a, m - 1, d));
  if (f.getUTCDate() !== d || f.getUTCMonth() !== m - 1) return null;
  return f.toISOString().slice(0, 10);
}

export function leerNumero(v) {
  if (v === '' || v === undefined || v === null) return null;
  const n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? null : n;
}

export function numero(n, decimales = 1) {
  const fijo = Number(n || 0).toFixed(decimales);
  const texto = decimales === 1 ? fijo.replace(/\.0$/, '') : fijo;
  return idioma() === 'en' ? texto : texto.replace('.', ',');
}

export function nombreSiembra(s) {
  const variedad = String(s.variedad || '').trim();
  if (!variedad) return s.cultivo;
  return claveCultivo(variedad).startsWith(claveCultivo(s.cultivo)) ? variedad : s.cultivo + ' ' + variedad;
}

export function textoSiembra(s, parcelas) {
  return nombreSiembra(s) + ' - ' + nombrePor(parcelas, s.parcelaId);
}

export function opcionesSiembra(siembras, parcelas) {
  const textos = siembras.map((s) => textoSiembra(s, parcelas));
  const veces = {};
  textos.forEach((x) => (veces[x] = (veces[x] || 0) + 1));
  return siembras.map((s, i) => ({
    valor: s.id,
    texto: veces[textos[i]] > 1 ? textos[i] + ' (' + verFecha(s.fecha) + ')' : textos[i],
  }));
}

export function enTemporada(fecha, temporada) {
  return Boolean(fecha) && fecha >= temporada.inicio && (!temporada.fin || fecha <= temporada.fin);
}

export function finDe(temporada, hoy = fechaLocal()) {
  return temporada.fin || (hoy > temporada.inicio ? hoy : temporada.inicio);
}

export function temporadaActual(temporadas, hoy) {
  return temporadas.find((x) => enTemporada(hoy, x));
}

export function diasDelMes(anio, mes) {
  const primero = new Date(Date.UTC(anio, mes, 1)).getUTCDay();
  const huecos = (primero + 6) % 7;
  const total = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const celdas = [];
  for (let i = 0; i < huecos; i++) celdas.push(null);
  for (let d = 1; d <= total; d++) celdas.push(d);
  while (celdas.length % 7 !== 0) celdas.push(null);
  return celdas;
}

export function claveCultivo(nombre) {
  return String(nombre || '')
    .trim()
    .toLowerCase();
}

export function cultivosDe(siembras) {
  const vistos = {};
  siembras.forEach((s) => {
    const k = claveCultivo(s.cultivo);
    if (k && !vistos[k]) vistos[k] = s.cultivo.trim().charAt(0).toUpperCase() + s.cultivo.trim().slice(1);
  });
  return Object.keys(vistos)
    .sort((a, b) => a.localeCompare(b))
    .map((k) => ({ id: k, texto: vistos[k] }));
}

export function filtrar(items, texto, aTexto) {
  const buscado = quitarAcentos(texto.trim().toLowerCase());
  if (!buscado) return items;
  return items.filter((x) => quitarAcentos(aTexto(x).toLowerCase()).includes(buscado));
}

function quitarAcentos(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
