import { sumarDias } from './cultivos';

export function diasConActividad(datos) {
  const dias = new Set();
  datos.riegos.forEach((r) => r.auto !== 'si' && r.fecha && dias.add(r.fecha));
  datos.siembras.forEach((s) => s.fecha && dias.add(s.fecha));
  datos.cosechas.forEach((c) => c.fecha && dias.add(c.fecha));
  return dias;
}

export function calcularRacha(datos, hoy) {
  const dias = diasConActividad(datos);
  let dia = dias.has(hoy) ? hoy : sumarDias(hoy, -1);
  let racha = 0;
  while (dias.has(dia)) {
    racha++;
    dia = sumarDias(dia, -1);
  }
  return { dias: racha, hoy: dias.has(hoy) };
}

export function mensajeRacha(racha) {
  if (racha.dias === 0) return 'Apunta algo hoy y empieza tu racha.';
  if (!racha.hoy) return 'Apunta algo hoy para no perder la racha.';
  if (racha.dias >= 7) return '¡Una semana o más cuidando tu huerto! Sigue así.';
  return '¡Muy bien! Hoy ya has cuidado tu huerto.';
}
