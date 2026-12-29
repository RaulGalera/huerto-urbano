import { StyleSheet } from 'react-native';

export const paletas = {
  claro: {
    verde: '#2d6a4f',
    verdeOscuro: '#1b4332',
    verdeClaro: '#e2efe6',
    verdeSuave: '#95d5b2',
    fondo: '#f5f2ea',
    superficie: '#ffffff',
    superficieAlta: '#faf8f3',
    texto: '#1c2b22',
    gris: '#56625a',
    grisClaro: '#e8e4da',
    borde: '#e6e1d5',
    bordeCampo: '#7a847c',
    rojo: '#b3261e',
    rojoClaro: '#fbe9e7',
    naranja: '#a24c0b',
    terracota: '#c8693d',
    miel: '#e2a72e',
    agua: '#2a6f97',
    lila: '#6f4fa0',
    blanco: '#ffffff',
    heroFondo: '#1b4332',
    heroTexto: '#ffffff',
    heroSuave: '#cfe5d8',
    sombra: 'rgba(16,30,22,0.45)',
    sombraTarjeta: 'rgba(28,43,34,0.08)',
  },
  oscuro: {
    verde: '#74c69d',
    verdeOscuro: '#0b1f16',
    verdeClaro: '#1c3528',
    verdeSuave: '#2d6a4f',
    fondo: '#0d1411',
    superficie: '#151f1a',
    superficieAlta: '#1a2620',
    texto: '#e7eee9',
    gris: '#a3b1a8',
    grisClaro: '#24312a',
    borde: '#25332b',
    bordeCampo: '#6f8076',
    rojo: '#f28b82',
    rojoClaro: '#3a1f1d',
    naranja: '#ffb36b',
    terracota: '#e38b5f',
    miel: '#f0c35a',
    agua: '#7cc0e8',
    lila: '#c3a6ec',
    blanco: '#0d1411',
    heroFondo: '#163626',
    heroTexto: '#f1f7f3',
    heroSuave: '#a9cdb9',
    sombra: 'rgba(0,0,0,0.65)',
    sombraTarjeta: 'rgba(0,0,0,0.35)',
  },
};

export const fuentes = {
  titulo: 'Fraunces_700Bold',
  subtitulo: 'Fraunces_600SemiBold',
};

export const colores = { ...paletas.claro };

let temaActual = 'claro';
let escalaActual = 1;
let sencilloActual = false;
let version = 0;

export const ESCALAS = { normal: 1, grande: 1.2, enorme: 1.4 };

export function tam(n) {
  return Math.round(n * escalaActual);
}

export function sombra(nivel = 1) {
  if (temaActual === 'oscuro') return {};
  const y = nivel === 1 ? 2 : 8;
  const r = nivel === 1 ? 10 : 24;
  return { boxShadow: `0px ${y}px ${r}px ${colores.sombraTarjeta}` };
}

function crearEstilos() {
  const alto = sencilloActual ? 58 : 50;
  return {
    pantalla: { flex: 1, paddingHorizontal: 16, paddingTop: 24 },
    titulo: {
      fontSize: tam(28),
      fontFamily: fuentes.titulo,
      color: colores.texto,
      marginBottom: 14,
      letterSpacing: -0.3,
    },
    subtitulo: { fontSize: tam(19), fontFamily: fuentes.subtitulo, color: colores.texto },
    tarjeta: {
      backgroundColor: colores.superficie,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colores.borde,
      ...sombra(1),
    },
    tarjetaTitulo: { fontSize: tam(16), fontWeight: '700', color: colores.texto },
    tarjetaTexto: { fontSize: tam(13), color: colores.gris, marginTop: 6 },
    boton: {
      backgroundColor: colores.verde,
      minHeight: alto,
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botonTexto: { color: colores.blanco, fontWeight: '700', fontSize: tam(16), letterSpacing: 0.2 },
    botonSecundario: {
      minHeight: alto,
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: colores.bordeCampo,
      backgroundColor: colores.superficie,
    },
    botonSecundarioTexto: { color: colores.texto, fontWeight: '700', fontSize: tam(15) },
    etiqueta: { fontSize: tam(13), fontWeight: '600', color: colores.gris, marginBottom: 6, marginTop: 14 },
    input: {
      backgroundColor: colores.superficieAlta,
      borderWidth: 1,
      borderColor: colores.bordeCampo,
      borderRadius: 14,
      minHeight: 48,
      paddingHorizontal: 14,
      fontSize: tam(15),
      color: colores.texto,
    },
    vacio: { color: colores.gris, textAlign: 'center', marginTop: 30 },
    fila: { flexDirection: 'row', alignItems: 'center' },
    seccion: {
      fontSize: tam(13),
      fontWeight: '700',
      color: colores.gris,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginTop: 10,
      marginBottom: 10,
    },
  };
}

export const estilos = StyleSheet.create(crearEstilos());

export function ponerTema(nombre, texto, sencillo = false) {
  const t = paletas[nombre] ? nombre : 'claro';
  const e = ESCALAS[texto] || 1;
  if (t === temaActual && e === escalaActual && sencillo === sencilloActual) return;
  temaActual = t;
  escalaActual = e;
  sencilloActual = sencillo;
  version++;
  Object.assign(colores, paletas[t]);
  Object.assign(estilos, StyleSheet.create(crearEstilos()));
}

export function porTema(crear) {
  let hechos = null;
  let deVersion = -1;
  return () => {
    if (deVersion !== version) {
      hechos = crear();
      deVersion = version;
    }
    return hechos;
  };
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
      minHeight: 44,
      paddingVertical: 6,
      paddingHorizontal: 16,
      borderRadius: 999,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: activo ? colores.verde : colores.bordeCampo,
      backgroundColor: activo ? colores.verde : colores.superficie,
    },
    texto: { fontSize: tam(13), fontWeight: activo ? '700' : '500', color: activo ? colores.blanco : colores.texto },
  };
}

export function nivel(n) {
  if (n === 'bien') return { color: colores.verde, icono: 'checkmark-circle' };
  if (n === 'aviso') return { color: colores.naranja, icono: 'time' };
  return { color: colores.rojo, icono: 'alert-circle' };
}
