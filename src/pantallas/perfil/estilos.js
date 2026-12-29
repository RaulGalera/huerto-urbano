import { StyleSheet } from 'react-native';
import { colores, estilos, porTema } from '../../estilos';

export const crearEstilos = porTema(() =>
  StyleSheet.create({
    filaHueco: { ...estilos.fila, gap: 12 },
    botones: { ...estilos.fila, gap: 10, flexWrap: 'wrap', marginTop: 12 },
    botonIcono: { ...estilos.botonSecundario, ...estilos.fila, gap: 8, flexGrow: 1 },
    botonConIcono: { ...estilos.botonSecundario, ...estilos.fila, gap: 8, marginTop: 10 },
    botonPeligro: { borderColor: colores.rojo },
    textoPeligro: { color: colores.rojo },
    boton: { ...estilos.botonSecundario, marginTop: 12 },
    opciones: { marginTop: 10 },
    lleno: { flex: 1 },
    aviso: { marginTop: 8 },
    avisoSuave: { ...estilos.tarjetaTexto, marginTop: 10 },
    buscador: { ...estilos.fila, gap: 8, marginTop: 10 },
    campoBuscar: { ...estilos.input, flex: 1, minWidth: 0 },
    botonBuscar: { ...estilos.boton, paddingHorizontal: 14, minHeight: 44 },
    resultado: { ...estilos.fila, gap: 8, paddingVertical: 10 },
    resultadoTexto: { color: colores.texto },
    resultadoDetalle: { color: colores.gris },
    etiquetaSeparada: { ...estilos.etiqueta, marginTop: 16 },
    textoSeparado: { ...estilos.tarjetaTexto, marginTop: 16 },
  }),
);
