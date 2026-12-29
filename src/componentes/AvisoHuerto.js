import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { useDatos } from '../datos';
import { useHuerto } from '../compartir';
import { colores, tam, porTema } from '../estilos';
import { t } from '../idioma';

export default function AvisoHuerto() {
  const { huerto } = useDatos();
  const { elegir } = useHuerto();
  if (!huerto) return null;
  const e = crearEstilos();
  return (
    <View style={e.caja}>
      <Ionicons name="people" size={22} color={colores.verde} />
      <Text style={e.texto}>
        {t('Estás en el huerto de')} {huerto.nombre}
      </Text>
      <Pressable accessibilityRole="button" onPress={() => elegir(null)} style={e.boton}>
        <Text style={e.botonTexto}>{t('Volver a mi huerto')}</Text>
      </Pressable>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    caja: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colores.verdeClaro,
      borderRadius: 14,
      padding: 12,
      marginTop: 12,
      marginHorizontal: 16,
    },
    texto: { flex: 1, minWidth: 160, color: colores.texto, fontSize: tam(15), fontWeight: '600' },
    boton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colores.verde,
    },
    botonTexto: { color: colores.verde, fontWeight: '700', fontSize: tam(15) },
  }),
);
