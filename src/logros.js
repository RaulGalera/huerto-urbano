import { claveDeCultivo, sumarDias } from './cultivos';
import { estacionDe } from './paisaje';
import { diasConActividad } from './racha';
import { claveCultivo } from './util';

function distintos(eventos, claveDe) {
  const vistos = new Set();
  return eventos.filter((x) => {
    const clave = claveDe(x);
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

function contar(eventos) {
  return eventos.map((x) => [x.fecha, 1]);
}

function rachas(datos, hoy) {
  const dias = [...diasConActividad(datos)].filter((d) => d <= hoy).sort();
  let seguidos = 0;
  let mejor = 0;
  const pasos = [];
  dias.forEach((d, i) => {
    seguidos = i && sumarDias(dias[i - 1], 1) === d ? seguidos + 1 : 1;
    if (seguidos > mejor) {
      mejor = seguidos;
      pasos.push([d, 1]);
    }
  });
  return pasos;
}

function historial(datos, hoy) {
  const siembraDe = new Map(datos.siembras.map((s) => [s.id, s]));
  const ordenar = (lista) =>
    lista.filter((x) => x.fecha && x.fecha <= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const siembras = ordenar(datos.siembras);
  const cosechas = ordenar(datos.cosechas.filter((c) => siembraDe.has(c.siembraId)));
  const cultivo = (c) => {
    const nombre = siembraDe.get(c.siembraId).cultivo;
    return claveDeCultivo(nombre) || claveCultivo(nombre);
  };
  return {
    siembras: contar(siembras),
    cosechas: contar(cosechas),
    kilos: cosechas.map((c) => [c.fecha, Number(c.kilos) || 0]),
    cultivos: contar(distintos(cosechas, cultivo)),
    estaciones: contar(distintos(cosechas, (c) => estacionDe(c.fecha))),
    temporadas: contar(distintos(cosechas, (c) => siembraDe.get(c.siembraId).temporadaId)),
    racha: rachas(datos, hoy),
    problemas: contar(ordenar((datos.plagas || []).filter((p) => p.resultado === 'bien'))),
    fotos: ordenar([...datos.siembras, ...datos.cosechas]).map((x) => [x.fecha, (x.fotos || []).length]),
  };
}

export const LOGROS = [
  { id: 'siembra', de: 'siembras', meta: 1, nombre: 'Manos a la tierra', que: 'Tu primera siembra' },
  { id: 'cosecha', de: 'cosechas', meta: 1, nombre: 'Del huerto a la mesa', que: 'Tu primera cosecha' },
  { id: 'semana', de: 'racha', meta: 7, nombre: 'Una semana entera', que: '7 días seguidos cuidando el huerto' },
  { id: 'kilos10', de: 'kilos', meta: 10, nombre: 'Cesta llena', que: '10 kilos cosechados' },
  { id: 'cultivos5', de: 'cultivos', meta: 5, nombre: 'De todo un poco', que: '5 cultivos distintos cosechados' },
  { id: 'problema', de: 'problemas', meta: 1, nombre: 'Planta salvada', que: 'Una plaga o enfermedad superada' },
  { id: 'temporadas', de: 'temporadas', meta: 2, nombre: 'Y volver a empezar', que: 'Cosecha en 2 temporadas' },
  { id: 'fotos', de: 'fotos', meta: 10, nombre: 'Álbum del huerto', que: '10 fotos de tus plantas' },
  { id: 'mes', de: 'racha', meta: 30, nombre: 'Un mes sin fallar', que: '30 días seguidos cuidando el huerto' },
  { id: 'cultivos10', de: 'cultivos', meta: 10, nombre: 'Huerto variado', que: '10 cultivos distintos cosechados' },
  { id: 'estaciones', de: 'estaciones', meta: 4, nombre: 'Todo el año', que: 'Cosecha en las 4 estaciones' },
  { id: 'kilos50', de: 'kilos', meta: 50, nombre: 'Despensa de casa', que: '50 kilos cosechados' },
];

function medir(pasos, meta) {
  let valor = 0;
  let fecha = null;
  pasos.forEach(([dia, suma]) => {
    valor = Math.round((valor + suma) * 1000) / 1000;
    if (!fecha && valor >= meta) fecha = dia;
  });
  return { valor, fecha, hecho: Boolean(fecha) };
}

export function calcularLogros(datos, hoy) {
  const pasos = historial(datos, hoy);
  return LOGROS.map((l) => ({ ...l, ...medir(pasos[l.de], l.meta) }));
}
