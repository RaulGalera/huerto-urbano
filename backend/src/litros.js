const CAUDAL_MANGUERA = 12;
const LITROS_REGADERA = 10;
const LITROS_GOTERO = 2;

function num(v) {
  if (v === '' || v === undefined || v === null) return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}

export function litrosDe(riego, parcela) {
  const manual = num(riego.litros);
  if (manual !== null) return manual;
  const p = parcela || {};
  const minutos = num(riego.minutos);
  if (riego.metodo === 'Manguera' && minutos !== null) return minutos * (num(p.caudal) || CAUDAL_MANGUERA);
  if (riego.metodo === 'Regadera' && num(riego.regaderas) !== null)
    return num(riego.regaderas) * (num(p.regadera) || LITROS_REGADERA);
  if (riego.metodo === 'Goteo' && minutos !== null && num(p.goteros))
    return (minutos / 60) * num(p.goteros) * (num(p.litrosGotero) || LITROS_GOTERO);
  return 0;
}
