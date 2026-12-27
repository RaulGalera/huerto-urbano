const MESES_FRIOS = [9, 10, 11, 12, 1];

export function esSiembraFria(fecha) {
  return MESES_FRIOS.includes(Number(String(fecha || '').slice(5, 7)));
}

function vaLenta(info, siembra) {
  return Boolean(info.diasFrio) && esSiembraFria(siembra.fecha);
}

export function diasPrevistos(info, siembra) {
  const base = vaLenta(info, siembra) ? info.diasFrio : info.dias;
  return siembra.origen === 'semilla' ? base + (info.semillero || 0) : base;
}

export function tandaDe(info, siembra) {
  if (!info) return '';
  const origen = info.semillero && siembra.origen ? '+' + siembra.origen : '';
  return origen + (vaLenta(info, siembra) ? '+frio' : '');
}
