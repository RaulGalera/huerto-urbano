import { useWindowDimensions } from 'react-native';

export const ANCHO_ESCRITORIO = 1000;

export const ANCHO_TABLET = 700;

export function columnasPara(ancho) {
  if (ancho >= 1500) return 3;
  if (ancho >= ANCHO_TABLET) return 2;
  return 1;
}

export function useEscritorio() {
  const { width } = useWindowDimensions();
  return { escritorio: width >= ANCHO_ESCRITORIO, columnas: columnasPara(width), ancho: width };
}
