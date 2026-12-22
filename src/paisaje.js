const CAMBIOS = [
  ['03-20', 'primavera'],
  ['06-21', 'verano'],
  ['09-22', 'otono'],
  ['12-21', 'invierno'],
];
const CONTRARIA = { primavera: 'otono', verano: 'invierno', otono: 'primavera', invierno: 'verano' };
const LUZ = { primavera: [7, 21], verano: [7, 22], otono: [8, 19], invierno: [8, 18] };

export function estacionDe(fecha, latitud = 40) {
  const dia = fecha.slice(5);
  let nombre = 'invierno';
  CAMBIOS.forEach(([desde, estacion]) => {
    if (dia >= desde) nombre = estacion;
  });
  return latitud < 0 ? CONTRARIA[nombre] : nombre;
}

export function momentoDe(hora, estacion) {
  const [sale, pone] = LUZ[estacion];
  if (hora < sale || hora >= pone) return 'noche';
  if (hora === sale || hora === pone - 1) return 'atardecer';
  return 'dia';
}

export function cieloDe(codigo) {
  if (codigo === null || codigo === undefined || codigo <= 1) return 'despejado';
  if (codigo <= 3) return 'nubes';
  if (codigo <= 48) return 'niebla';
  if (codigo <= 67) return 'lluvia';
  if (codigo <= 77) return 'nieve';
  if (codigo <= 82) return 'lluvia';
  if (codigo <= 86) return 'nieve';
  return 'tormenta';
}

const CIELOS = {
  primavera: ['#8fd0ee', '#e8f6ea'],
  verano: ['#66bdec', '#fdf0cf'],
  otono: ['#a9c8d6', '#fbe3c4'],
  invierno: ['#a9c3d4', '#eef3f5'],
};

export function coloresCielo(estacion, momento, cielo) {
  if (momento === 'noche') return ['#0b1a33', '#2b4a66'];
  const gris = ['lluvia', 'tormenta', 'niebla', 'nieve'].includes(cielo);
  if (gris) return cielo === 'tormenta' ? ['#5d6d7a', '#a9b6bb'] : ['#93a7b3', '#dfe7e8'];
  if (momento === 'atardecer') return ['#7d74ad', '#f9b981'];
  return CIELOS[estacion];
}

export const CAMPO = {
  primavera: { lejos: '#9bd0a0', cerca: '#62ad77', copa: '#f3b6c8', copa2: '#f9d3de' },
  verano: { lejos: '#b9cf7c', cerca: '#6aa553', copa: '#3f8f4c', copa2: '#5fae5a' },
  otono: { lejos: '#dcb673', cerca: '#a98645', copa: '#d9772f', copa2: '#eda244' },
  invierno: { lejos: '#e4edf1', cerca: '#b4c9cb', copa: null, copa2: null },
};

export function apagar(color) {
  if (!color) return color;
  const noche = [11, 26, 51];
  const partes = [1, 3, 5].map((i, k) => Math.round(parseInt(color.slice(i, i + 2), 16) * 0.5 + noche[k] * 0.5));
  return '#' + partes.map((n) => n.toString(16).padStart(2, '0')).join('');
}
