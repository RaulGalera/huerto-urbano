import { sumarDias } from './cultivos';
import { nombrePor, nombreSiembra } from './util';

export const DIAS_POR_PAGINA = 20;
const MARGEN_RECUERDO = 7;

function porFecha(datos, parcelaId) {
  const siembras = new Map(datos.siembras.map((s) => [s.id, s]));
  const primeras = new Map();
  datos.cosechas.forEach((c) => {
    const antes = primeras.get(c.siembraId);
    if (c.fecha && (!antes || c.fecha < antes.fecha)) primeras.set(c.siembraId, c);
  });
  const nombre = (id) => nombrePor(datos.parcelas, id);
  const lista = [];
  const poner = (x) => {
    if (x.fecha && (!parcelaId || x.parcelas.includes(parcelaId))) lista.push(x);
  };
  datos.siembras.forEach((s) =>
    poner({
      id: 's' + s.id,
      tipo: 'siembra',
      fecha: s.fecha,
      parcelas: [s.parcelaId],
      lugar: nombre(s.parcelaId),
      cultivo: s.cultivo,
      nombre: nombreSiembra(s),
      cantidad: Number(s.cantidad) || 0,
      fotos: s.fotos || [],
      notas: s.notas || '',
    }),
  );
  datos.cosechas.forEach((c) => {
    const s = siembras.get(c.siembraId);
    if (!s) return;
    poner({
      id: 'c' + c.id,
      tipo: 'cosecha',
      fecha: c.fecha,
      parcelas: [s.parcelaId],
      lugar: nombre(s.parcelaId),
      cultivo: s.cultivo,
      nombre: nombreSiembra(s),
      kilos: Number(c.kilos) || 0,
      primera: primeras.get(s.id) === c,
      fotos: c.fotos || [],
      notas: c.notas || '',
    });
  });
  (datos.plagas || []).forEach((p) => {
    const s = siembras.get(p.siembraId);
    poner({
      id: 'p' + p.id,
      tipo: 'plaga',
      fecha: p.fecha,
      parcelas: [p.parcelaId],
      lugar: nombre(p.parcelaId),
      cultivo: s ? s.cultivo : '',
      nombre: p.problema,
      planta: s ? nombreSiembra(s) : '',
      tratamiento: p.tratamiento || '',
      fotos: [],
      notas: p.notas || '',
    });
  });
  const riegos = new Map();
  datos.riegos.forEach((r) => {
    if (!r.fecha || r.auto === 'si' || (parcelaId && r.parcelaId !== parcelaId)) return;
    riegos.set(r.fecha, new Set([...(riegos.get(r.fecha) || []), r.parcelaId]));
  });
  riegos.forEach((ids, fecha) =>
    poner({
      id: 'r' + fecha,
      tipo: 'riego',
      fecha,
      parcelas: [...ids],
      lugar: [...ids].map(nombre).join(', '),
      fotos: [],
      notas: '',
    }),
  );
  return lista;
}

const ORDEN = { siembra: 0, cosecha: 1, plaga: 2, riego: 3 };

export function diasDelDiario(datos, { parcelaId = null, conRiegos = true, hasta = null } = {}) {
  const dias = new Map();
  porFecha(datos, parcelaId)
    .filter((x) => (conRiegos || x.tipo !== 'riego') && (!hasta || x.fecha <= hasta))
    .forEach((x) => dias.set(x.fecha, [...(dias.get(x.fecha) || []), x]));
  return [...dias]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([fecha, entradas]) => ({ fecha, entradas: entradas.sort((a, b) => ORDEN[a.tipo] - ORDEN[b.tipo]) }));
}

function haceUnAnio(fecha) {
  const anterior = Number(fecha.slice(0, 4)) - 1 + fecha.slice(4);
  return anterior.endsWith('-02-29') ? anterior.slice(0, 8) + '28' : anterior;
}

export function recuerdos(datos, fecha) {
  const centro = haceUnAnio(fecha);
  const desde = sumarDias(centro, -MARGEN_RECUERDO);
  const hasta = sumarDias(centro, MARGEN_RECUERDO);
  return porFecha(datos, null)
    .filter((x) => x.tipo !== 'riego' && x.fecha >= desde && x.fecha <= hasta)
    .sort((a, b) => b.fotos.length - a.fotos.length || a.fecha.localeCompare(b.fecha))
    .slice(0, 3);
}
