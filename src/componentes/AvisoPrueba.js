import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCuenta } from '../cuenta';
import { colores, tam, porTema } from '../estilos';
import { t } from '../idioma';

export default function AvisoPrueba() {
  const { usuario, pedirCuenta } = useCuenta();
  if (!usuario || !usuario.invitado) return null;
  const e = crearEstilos();
  return (
    <View style={e.caja}>
      <Text style={e.texto}>{t('Estás probando sin cuenta. Todo se guarda solo en este dispositivo.')}</Text>
      <Pressable accessibilityRole="button" onPress={pedirCuenta} style={e.boton}>
        <Text style={e.botonTexto}>{t('Crear cuenta')}</Text>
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
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginTop: 12,
      marginHorizontal: 16,
    },
    texto: { flex: 1, minWidth: 150, color: colores.texto, fontSize: tam(14), lineHeight: tam(20) },
    boton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colores.verde,
    },
    botonTexto: { color: colores.verde, fontWeight: '700', fontSize: tam(15) },
  }),
);
