import { infoCultivo } from './cultivos';
import { epocaSiembra, zonaDe } from './clima';
import { claveCultivoCatalogo, repiteFamilia, vecinas } from './consejos';
import { temporadaPara } from './temporadas';
import { claveCultivo, enTemporada, temporadaActual } from './util';

export const NUEVA = 'nueva';

function clave(nombre) {
  return claveCultivoCatalogo(nombre) || claveCultivo(nombre);
}

function diaDelAnio(iso) {
  return Number(iso.slice(5, 7)) * 31 + Number(iso.slice(8, 10));
}

function lejos(a, b) {
  const d = Math.abs(diaDelAnio(a) - diaDelAnio(b));
  return Math.min(d, 372 - d);
}

export function temporadaDestino(datos, hoy) {
  const actual = temporadaActual(datos.temporadas, hoy);
  if (actual) return actual;
  return datos.temporadas.filter((x) => x.inicio > hoy).sort((a, b) => (a.inicio < b.inicio ? -1 : 1))[0] || null;
}

export function temporadaNueva(datos, hoy) {
  return datos.temporadas.length ? { id: NUEVA, ...temporadaPara(datos.temporadas, hoy) } : null;
}

export function temporadasOrigen(datos, destino) {
  if (!destino) return [];
  return datos.temporadas
    .filter((x) => x.inicio < destino.inicio && datos.siembras.some((s) => s.temporadaId === x.id))
    .sort(
      (a, b) => lejos(a.inicio, destino.inicio) - lejos(b.inicio, destino.inicio) || b.inicio.localeCompare(a.inicio),
    );
}

export function moverFecha(fecha, destino, hoy) {
  const anio = Number(destino.inicio.slice(0, 4));
  const dia = fecha.slice(5) === '02-29' ? '02-28' : fecha.slice(5);
  const igual = [anio, anio + 1].map((a) => a + '-' + dia).find((f) => enTemporada(f, destino));
  if (igual) return igual;
  return enTemporada(hoy, destino) ? hoy : destino.inicio;
}

function parcelaQueRota(datos, siembra) {
  if (!repiteFamilia(datos, siembra)) return siembra.parcelaId;
  const puestas = (p) =>
    datos.siembras.filter((s) => s.parcelaId === p.id && s.temporadaId === siembra.temporadaId).length;
  const otra = [...datos.parcelas]
    .sort((a, b) => puestas(a) - puestas(b))
    .find((p) => {
      const nueva = { ...siembra, parcelaId: p.id };
      return !repiteFamilia(datos, nueva) && !vecinas(datos, nueva).enemigas.length;
    });
  return otra ? otra.id : siembra.parcelaId;
}

export function propuestas(datos, { origen, destino, hoy, rotar }) {
  const zona = zonaDe(datos.ajustes);
  const puestas = new Set(datos.siembras.filter((s) => s.temporadaId === destino.id).map((s) => clave(s.cultivo)));
  const lista = [];
  datos.siembras
    .filter((s) => s.temporadaId === origen.id)
    .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))
    .forEach((s) => {
      const nueva = {
        cultivo: s.cultivo,
        parcelaId: s.parcelaId,
        temporadaId: destino.id,
        fecha: moverFecha(s.fecha, destino, hoy),
        cantidad: s.cantidad === undefined ? '' : s.cantidad,
        notas: s.notas || '',
      };
      if (s.variedad) nueva.variedad = s.variedad;
      if (s.origen) nueva.origen = s.origen;
      const conPuestas = { ...datos, siembras: [...datos.siembras, ...lista.map((x) => x.siembra)] };
      if (rotar) nueva.parcelaId = parcelaQueRota(conPuestas, nueva);
      const info = infoCultivo(s.cultivo);
      const avisos = [];
      if (puestas.has(clave(s.cultivo))) avisos.push('repetida');
      if (info && !epocaSiembra(info, nueva.fecha, zona).enEpoca) avisos.push('epoca');
      if (repiteFamilia(datos, nueva)) avisos.push('familia');
      lista.push({ clave: s.id, siembra: nueva, antes: s.parcelaId, avisos });
    });
  return lista;
}

export function marcadasAlAbrir(lista) {
  return lista.filter((x) => !x.avisos.includes('repetida') && !x.avisos.includes('epoca')).map((x) => x.clave);
}
