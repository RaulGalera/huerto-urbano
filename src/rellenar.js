import { cultivos } from './cultivos';
import { claveCultivoCatalogo, grupoDe, relacion, repiteFamilia, siguienteRotacion } from './consejos';
import { epocaSiembra, zonaDe } from './clima';
import { sirve } from './semillas';
import { vecinos } from './plano';

const MAX_PROPUESTOS = 12;
const MIN_PROPUESTOS = 5;
const MAX_ESPERA = 3;
const PUNTOS = { toca: 4, tienes: 3, conoces: 2 };

function inicioDeMes(fecha, meses) {
  const [anio, mes] = fecha.split('-').map(Number);
  const total = anio * 12 + mes - 1 + meses;
  return Math.floor(total / 12) + '-' + String((total % 12) + 1).padStart(2, '0') + '-01';
}

export function proponer(datos, { parcelaId, temporadaId }, fecha) {
  const zona = zonaDe(datos.ajustes);
  const rotacion = siguienteRotacion(datos, parcelaId, temporadaId, Number(fecha.slice(5, 7)));
  const tienes = new Set(datos.semillas.filter((s) => sirve(s, fecha)).map((s) => claveCultivoCatalogo(s.cultivo)));
  const conoces = new Set(datos.siembras.map((s) => claveCultivoCatalogo(s.cultivo)));
  const validos = Object.keys(cultivos).filter(
    (clave) => !repiteFamilia(datos, { cultivo: clave, parcelaId, temporadaId }),
  );
  const lista = [];
  for (let espera = 0; espera <= MAX_ESPERA && lista.length < MIN_PROPUESTOS; espera++) {
    const dia = espera ? inicioDeMes(fecha, espera) : fecha;
    validos
      .filter((clave) => !lista.some((p) => p.clave === clave) && epocaSiembra(cultivos[clave], dia, zona).enEpoca)
      .forEach((clave) => {
        const motivos = [];
        if (rotacion && grupoDe(clave) === rotacion.siguiente) motivos.push('toca');
        if (tienes.has(clave)) motivos.push('tienes');
        if (conoces.has(clave)) motivos.push('conoces');
        const puntos = motivos.reduce((a, m) => a + PUNTOS[m], 0) - espera;
        lista.push({ clave, motivos, puntos, desde: espera ? Number(dia.slice(5, 7)) : null });
      });
  }
  return lista.sort((a, b) => b.puntos - a.puntos || a.clave.localeCompare(b.clave)).slice(0, MAX_PROPUESTOS);
}

export function cuantosCultivos(libres) {
  return Math.min(5, Math.max(1, Math.ceil(libres / 3)));
}

export function elegirCompatibles(propuestos, plano) {
  const libres = plano.celdas.filter((c) => !c).length;
  const puestos = [...new Set(plano.celdas.filter(Boolean))];
  const elegidos = [];
  const quedan = [...propuestos];
  while (elegidos.length < cuantosCultivos(libres) && quedan.length) {
    const compania = [...puestos, ...elegidos];
    let mejor = null;
    quedan.forEach((p) => {
      const relaciones = compania.map((c) => relacion(p.clave, c));
      if (relaciones.includes('enemiga')) return;
      const valor = p.puntos + relaciones.filter((r) => r === 'amiga').length;
      if (!mejor || valor > mejor.valor) mejor = { clave: p.clave, valor };
    });
    if (!mejor) break;
    elegidos.push(mejor.clave);
    quedan.splice(
      quedan.findIndex((p) => p.clave === mejor.clave),
      1,
    );
  }
  return elegidos;
}

export function rellenar(plano, claves) {
  const celdas = [...plano.celdas];
  const libres = celdas.filter((c) => !c).length;
  const cupo = Math.ceil(libres / Math.max(1, claves.length));
  const puestas = Object.fromEntries(claves.map((k) => [k, 0]));
  celdas.forEach((ocupada, i) => {
    if (ocupada) return;
    const cerca = vecinos(plano, i)
      .map((v) => celdas[v])
      .filter(Boolean);
    const anterior = i % plano.columnas ? celdas[i - 1] : '';
    let mejor = null;
    claves.forEach((clave) => {
      const relaciones = cerca.map((c) => relacion(clave, c));
      if (relaciones.includes('enemiga')) return;
      const valor =
        (puestas[clave] < cupo ? 100 : 0) +
        (clave === anterior ? 10 : 0) +
        Math.min(4, relaciones.filter((r) => r === 'amiga').length) -
        puestas[clave] / 100;
      if (!mejor || valor > mejor.valor) mejor = { clave, valor };
    });
    if (!mejor) return;
    celdas[i] = mejor.clave;
    puestas[mejor.clave]++;
  });
  return { ...plano, celdas };
}
