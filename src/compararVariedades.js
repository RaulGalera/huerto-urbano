import { claveDeCultivo, sumarDias } from './cultivos';
import { claveCultivo } from './util';

const DIAS_SIN_COSECHA = 30;
const VENTAJA = 1.1;

function dias(desde, hasta) {
  return Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000);
}

function mediana(lista) {
  const orden = [...lista].sort((a, b) => a - b);
  const medio = Math.floor(orden.length / 2);
  return orden.length % 2 ? orden[medio] : Math.round((orden[medio - 1] + orden[medio]) / 2);
}

function mayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function variedadDe(siembra) {
  const variedad = String(siembra.variedad || '').trim();
  const cultivo = claveCultivo(siembra.cultivo);
  const corta = claveCultivo(variedad).startsWith(cultivo + ' ') ? variedad.slice(cultivo.length).trim() : variedad;
  return mayuscula(corta);
}

function resumir(nombre, siembras, cosechasDe, plagasDe, hoy) {
  let kilos = 0;
  let kilosContados = 0;
  let plantas = 0;
  let plagas = 0;
  let enCurso = false;
  const primeras = [];
  siembras.forEach((s) => {
    const cosechas = cosechasDe.get(s.id);
    const suma = cosechas.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
    const fechas = cosechas
      .map((c) => c.fecha)
      .filter(Boolean)
      .sort();
    kilos += suma;
    plagas += plagasDe.get(s.id) || 0;
    if (Number(s.cantidad) > 0) {
      plantas += Number(s.cantidad);
      kilosContados += suma;
    }
    if (fechas.length && s.fecha && fechas[0] >= s.fecha) primeras.push(dias(s.fecha, fechas[0]));
    if (fechas.length && fechas[fechas.length - 1] >= sumarDias(hoy, -DIAS_SIN_COSECHA)) enCurso = true;
  });
  return {
    clave: claveCultivo(nombre),
    nombre,
    veces: siembras.length,
    kilos,
    plantas,
    porPlanta: plantas ? kilosContados / plantas : null,
    dias: primeras.length ? mediana(primeras) : null,
    plagas,
    enCurso,
  };
}

function mejorDe(variedades) {
  const conDato = variedades.filter((v) => v.porPlanta > 0);
  if (conDato.length < 2) return null;
  return conDato[0].porPlanta >= conDato[1].porPlanta * VENTAJA ? conDato[0].clave : null;
}

export function compararVariedades(datos, hoy) {
  const cosechasDe = new Map();
  datos.cosechas.forEach((c) => cosechasDe.set(c.siembraId, [...(cosechasDe.get(c.siembraId) || []), c]));
  const plagasDe = new Map();
  (datos.plagas || []).forEach((p) => plagasDe.set(p.siembraId, (plagasDe.get(p.siembraId) || 0) + 1));

  const cultivos = new Map();
  datos.siembras.forEach((s) => {
    const nombre = variedadDe(s);
    if (!nombre || !cosechasDe.has(s.id)) return;
    const cultivo = claveDeCultivo(s.cultivo) || claveCultivo(s.cultivo);
    if (!cultivos.has(cultivo)) cultivos.set(cultivo, { cultivo: mayuscula(s.cultivo.trim()), grupos: new Map() });
    const { grupos } = cultivos.get(cultivo);
    const clave = claveCultivo(nombre);
    if (!grupos.has(clave)) grupos.set(clave, { nombre, siembras: [] });
    grupos.get(clave).siembras.push(s);
  });

  return [...cultivos]
    .filter(([, x]) => x.grupos.size > 1)
    .map(([clave, x]) => {
      const variedades = [...x.grupos.values()]
        .map((g) => resumir(g.nombre, g.siembras, cosechasDe, plagasDe, hoy))
        .sort((a, b) => (b.porPlanta ?? -1) - (a.porPlanta ?? -1) || b.kilos - a.kilos);
      return { clave, cultivo: x.cultivo, variedades, mejor: mejorDe(variedades) };
    })
    .sort((a, b) => a.cultivo.localeCompare(b.cultivo));
}
