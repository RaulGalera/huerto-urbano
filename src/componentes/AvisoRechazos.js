import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDatos } from '../datos';
import { colores, tam, porTema } from '../estilos';
import { t, tError } from '../idioma';

export default function AvisoRechazos() {
  const { rechazos, reintentarRechazos, descartarRechazos } = useDatos();
  if (!rechazos || rechazos.length === 0) return null;
  const n = rechazos.length;
  const motivo = rechazos[n - 1].motivo;
  const estilos = crearEstilos();
  return (
    <View style={estilos.caja}>
      <Text accessibilityRole="alert" style={estilos.texto}>
        {(n === 1
          ? t('1 cambio no se ha podido guardar en la nube')
          : n + ' ' + t('cambios no se han podido guardar en la nube')) +
          (motivo ? ': ' + tError(motivo) : '') +
          '. ' +
          t('Siguen en este dispositivo.')}
      </Text>
      <View style={estilos.botones}>
        <Pressable accessibilityRole="button" onPress={reintentarRechazos} style={estilos.boton}>
          <Text style={estilos.botonTexto}>{t('Reintentar')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={descartarRechazos} style={estilos.boton}>
          <Text style={estilos.botonTexto}>{t('Descartar')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    caja: {
      backgroundColor: colores.rojoClaro,
      borderColor: colores.rojo,
      borderWidth: 1,
      borderRadius: 14,
      padding: 14,
      marginTop: 12,
      marginHorizontal: 16,
    },
    texto: { color: colores.texto, fontSize: tam(15) },
    botones: { flexDirection: 'row', gap: 10, marginTop: 10 },
    boton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: colores.rojo },
    botonTexto: { color: colores.rojo, fontWeight: '700', fontSize: tam(15) },
  }),
);
