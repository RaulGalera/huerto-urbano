export const paletas = {
  claro: {
    verde: '#2f7d32',
    verdeClaro: '#e8f5e9',
    fondo: '#f6f7f2',
    superficie: '#ffffff',
    texto: '#1f2a1f',
    gris: '#5c6b5c',
    grisClaro: '#d9ddd2',
    borde: '#d5dccf',
    bordeCampo: '#7d8a7d',
    rojo: '#c62828',
    rojoClaro: '#fdecea',
    naranja: '#b85400',
    blanco: '#ffffff',
    sombra: 'rgba(0,0,0,0.35)',
  },
  oscuro: {
    verde: '#66bb6a',
    verdeClaro: '#1f3322',
    fondo: '#111511',
    superficie: '#1b211b',
    texto: '#e6ece6',
    gris: '#9aa89a',
    grisClaro: '#2c352c',
    borde: '#2f3a2f',
    bordeCampo: '#707e70',
    rojo: '#ef7070',
    rojoClaro: '#3a1f1f',
    naranja: '#ffa040',
    blanco: '#0f140f',
    sombra: 'rgba(0,0,0,0.6)',
  },
};

export const colores = { ...paletas.claro };

let temaActual = 'claro';
let escalaActual = 1;
let sencilloActual = false;

export const ESCALAS = { normal: 1, grande: 1.2, enorme: 1.4 };

export function tam(n) {
  return Math.round(n * escalaActual);
}

function crearEstilos() {
  const alto = sencilloActual ? 58 : 48;
  return {
    pantalla: { flex: 1, paddingHorizontal: 16, paddingTop: 24 },
    titulo: { fontSize: tam(24), fontWeight: '700', color: colores.texto, marginBottom: 14 },
    tarjeta: {
      backgroundColor: colores.superficie,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 16,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colores.borde,
    },
    tarjetaTitulo: { fontSize: tam(15), fontWeight: '600', color: colores.texto },
    tarjetaTexto: { fontSize: tam(12), color: colores.gris, marginTop: 6 },
    boton: {
      backgroundColor: colores.verde,
      minHeight: alto,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botonTexto: { color: colores.blanco, fontWeight: '600', fontSize: tam(15) },
    botonSecundario: {
      minHeight: alto,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colores.bordeCampo,
      backgroundColor: colores.superficie,
    },
    botonSecundarioTexto: { color: colores.texto, fontWeight: '600', fontSize: tam(15) },
    etiqueta: { fontSize: tam(13), color: colores.gris, marginBottom: 6, marginTop: 12 },
    input: {
      backgroundColor: colores.superficie,
      borderWidth: 1,
      borderColor: colores.bordeCampo,
      borderRadius: 8,
      minHeight: 44,
      paddingHorizontal: 12,
      fontSize: tam(15),
      color: colores.texto,
    },
    vacio: { color: colores.gris, textAlign: 'center', marginTop: 30 },
    fila: { flexDirection: 'row', alignItems: 'center' },
  };
}

export const estilos = crearEstilos();

export function ponerTema(nombre, texto, sencillo = false) {
  const t = paletas[nombre] ? nombre : 'claro';
  const e = ESCALAS[texto] || 1;
  if (t === temaActual && e === escalaActual && sencillo === sencilloActual) return;
  temaActual = t;
  escalaActual = e;
  sencilloActual = sencillo;
  Object.assign(colores, paletas[t]);
  Object.assign(estilos, crearEstilos());
}

export function esSencillo() {
  return sencilloActual;
}

export function tema() {
  return temaActual;
}

export function estiloChip(activo) {
  return {
    caja: {
      minHeight: 32,
      paddingVertical: 5,
      paddingHorizontal: 14,
      borderRadius: 16,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: activo ? colores.verde : colores.bordeCampo,
      backgroundColor: activo ? colores.verde : colores.superficie,
    },
    texto: { fontSize: tam(13), fontWeight: activo ? '600' : '400', color: activo ? colores.blanco : colores.texto },
  };
}

export function nivel(n) {
  if (n === 'bien') return { color: colores.verde, icono: 'checkmark-circle' };
  if (n === 'aviso') return { color: colores.naranja, icono: 'time' };
  return { color: colores.rojo, icono: 'alert-circle' };
}
