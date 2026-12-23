import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { letraPestana, useEscritorio } from '../ancho';
import { colores, tam } from '../estilos';
import { t } from '../idioma';
import { conEspacio } from '../web';

export default function BarraPestanas({ pestanas, marcada, sencillo, onIr }) {
  const { ancho } = useEscritorio();
  const e = crearEstilos(sencillo);
  const letra = letraPestana(
    ancho,
    pestanas.map((p) => t(p.texto)),
    sencillo ? 13 : tam(11),
  );
  return (
    <View role="tablist" aria-label={t('Menú principal')} style={e.barra}>
      {pestanas.map((p) => {
        const activo = p.clave === marcada;
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel={t(p.largo || p.texto)}
            aria-selected={activo}
            key={p.clave}
            onPress={() => onIr(p.clave)}
            {...conEspacio(() => onIr(p.clave))}
            style={e.pestana}
          >
            <View style={[e.pestanaIcono, activo && e.pestanaIconoActivo]}>
              <Ionicons
                name={activo ? p.icono : p.icono + '-outline'}
                size={sencillo ? 26 : 22}
                color={activo ? colores.verde : colores.gris}
              />
            </View>
            <Text
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
              style={[e.pestanaTexto, { fontSize: letra }, activo && e.pestanaTextoActiva]}
            >
              {t(p.texto)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function crearEstilos(sencillo) {
  return StyleSheet.create({
    barra: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
      paddingTop: 8,
      paddingBottom: sencillo ? 12 : 10,
      paddingHorizontal: 4,
    },
    pestana: { flex: 1, alignItems: 'center' },
    pestanaIcono: {
      width: sencillo ? 64 : 56,
      height: sencillo ? 36 : 32,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pestanaIconoActivo: { backgroundColor: colores.verdeClaro },
    pestanaTexto: { marginTop: 4, fontWeight: '500', color: colores.gris },
    pestanaTextoActiva: { fontWeight: '700', color: colores.verde },
  });
}
