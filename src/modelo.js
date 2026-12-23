const LISTAS = ['temporadas', 'parcelas', 'siembras', 'riegos', 'cosechas', 'plagas', 'semillas'];

const PADRE = { parcelas: 'parcelaId', temporadas: 'temporadaId', siembras: 'siembraId' };

export const vacio = {
  temporadas: [],
  parcelas: [],
  siembras: [],
  riegos: [],
  cosechas: [],
  plagas: [],
  semillas: [],
  ajustes: {},
};

export function tieneDatos(d) {
  return Boolean(d) && LISTAS.some((l) => (d[l] || []).length > 0);
}

export function sonDatos(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.parcelas)) return false;
  return LISTAS.every((l) => d[l] === undefined || (Array.isArray(d[l]) && d[l].every((x) => x && x.id)));
}

export function soloDatos(d) {
  const r = { ajustes: d.ajustes || {} };
  LISTAS.forEach((l) => (r[l] = d[l] || []));
  return r;
}

export function sinElemento(d, tipo, id) {
  const n = { ...d, [tipo]: d[tipo].filter((x) => x.id !== id) };
  if (tipo === 'parcelas') {
    n.riegos = n.riegos.filter((r) => r.parcelaId !== id);
    n.plagas = n.plagas.filter((x) => x.parcelaId !== id);
  }
  if (tipo === 'parcelas' || tipo === 'temporadas') {
    const campo = tipo === 'parcelas' ? 'parcelaId' : 'temporadaId';
    const siembrasBorradas = n.siembras.filter((s) => s[campo] === id).map((s) => s.id);
    n.siembras = n.siembras.filter((s) => s[campo] !== id);
    n.cosechas = n.cosechas.filter((c) => !siembrasBorradas.includes(c.siembraId));
  }
  if (tipo === 'siembras') n.cosechas = n.cosechas.filter((c) => c.siembraId !== id);
  return n;
}

export function rutaDe(op) {
  const [tipo, id] = String(op.ruta || '')
    .split('?')[0]
    .split('/')
    .filter(Boolean);
  return { tipo, id };
}

function conElemento(datos, op) {
  const { tipo, id } = rutaDe(op);
  if (op.metodo !== 'PUT' || !LISTAS.includes(tipo) || !op.cuerpo || op.cuerpo.id !== id) return datos;
  const lista = datos[tipo] || [];
  const nueva = lista.some((x) => x.id === id)
    ? lista.map((x) => (x.id === id ? op.cuerpo : x))
    : [...lista, op.cuerpo];
  return { ...datos, [tipo]: nueva };
}

export function conRechazados(datos, rechazos) {
  return rechazos.reduce(conElemento, datos);
}

export function sinResueltos(rechazos, op) {
  const { tipo, id } = rutaDe(op);
  if (tipo === 'importar') return [];
  if (!LISTAS.includes(tipo) || !id) return rechazos;
  const deEse = (x) => rutaDe(x).tipo === tipo && rutaDe(x).id === id;
  const colgado = ({ cuerpo }) => op.metodo === 'DELETE' && cuerpo && cuerpo[PADRE[tipo]] === id;
  return rechazos.filter((x) => !deEse(x) && !colgado(x));
}

export function cambiosDe(antes, ahora) {
  const claves = [...new Set([...Object.keys(antes), ...Object.keys(ahora)])];
  const distintas = claves.filter((c) => JSON.stringify(antes[c]) !== JSON.stringify(ahora[c]));
  return Object.fromEntries(distintas.map((c) => [c, ahora[c] === undefined ? null : ahora[c]]));
}

export function conCambios(ajustes, cambios) {
  return Object.fromEntries(Object.entries({ ...ajustes, ...cambios }).filter(([, v]) => v !== null));
}

export function conPendientes(datos, ops) {
  return ops.reduce((d, op) => {
    const { tipo, id } = rutaDe(op);
    if (tipo === 'importar') return { ...d, ...soloDatos(op.cuerpo) };
    if (tipo === 'ajustes') return { ...d, ajustes: op.cambios ? conCambios(d.ajustes, op.cambios) : op.cuerpo };
    if (op.siFalta && (d[tipo] || []).some((x) => x.id === id)) return d;
    if (op.metodo === 'DELETE' && LISTAS.includes(tipo)) return sinElemento({ ...vacio, ...d }, tipo, id);
    return conElemento(d, op);
  }, datos);
}
