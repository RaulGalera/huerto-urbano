import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import FotoPerfil from './FotoPerfil';
import { useCuenta } from '../cuenta';
import { colores, fuentes, tam, porTema } from '../estilos';
import { t } from '../idioma';

function fondoMenu(activo, encima) {
  if (activo) return { backgroundColor: colores.heroTexto };
  return { backgroundColor: encima ? 'rgba(255,255,255,0.08)' : 'transparent' };
}

export default function MenuLateral({ pestanas, marcada, perfil, onIr, onPerfil }) {
  const { usuario } = useCuenta();
  const e = crearEstilos();
  return (
    <View role="navigation" aria-label={t('Menú principal')} style={e.menu}>
      <View style={e.marca}>
        <View style={e.marcaIcono}>
          <Ionicons name="leaf" size={22} color={colores.verdeOscuro} />
        </View>
        <Text style={e.marcaTexto}>Huerto Urbano</Text>
      </View>
      <View role="tablist" aria-orientation="vertical">
        {pestanas.map((p) => {
          const activo = !perfil && p.clave === marcada;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={t(p.largo || p.texto)}
              aria-selected={activo}
              key={p.clave}
              onPress={() => onIr(p.clave)}
              style={({ hovered }) => [e.opcionMenu, fondoMenu(activo, hovered)]}
            >
              <Ionicons
                name={activo ? p.icono : p.icono + '-outline'}
                size={20}
                color={activo ? colores.heroFondo : colores.heroSuave}
              />
              <Text style={[e.opcionMenuTexto, activo && e.opcionMenuTextoActivo]}>{t(p.largo || p.texto)}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={e.lleno} />
      <Pressable
        accessibilityRole="button"
        aria-current={perfil ? 'page' : undefined}
        onPress={onPerfil}
        style={({ hovered }) => [e.opcionMenu, e.miCuenta, fondoMenu(perfil, hovered)]}
      >
        {usuario && usuario.foto ? (
          <FotoPerfil tamano={26} />
        ) : (
          <Ionicons
            name={perfil ? 'person-circle' : 'person-circle-outline'}
            size={24}
            color={perfil ? colores.heroFondo : colores.heroSuave}
          />
        )}
        <Text style={[e.opcionMenuTexto, perfil && e.opcionMenuTextoActivo]}>{t('Mi cuenta')}</Text>
      </Pressable>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    menu: { width: 248, backgroundColor: colores.heroFondo, paddingTop: 28, paddingHorizontal: 14 },
    marca: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, marginBottom: 32 },
    marcaIcono: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: colores.verdeSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    marcaTexto: { flexShrink: 1, fontSize: 20, fontFamily: fuentes.titulo, color: colores.heroTexto },
    opcionMenu: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 14,
      marginBottom: 4,
    },
    miCuenta: { marginBottom: 18 },
    opcionMenuTexto: { fontSize: tam(15), fontWeight: '500', color: colores.heroTexto },
    opcionMenuTextoActivo: { fontWeight: '700', color: colores.heroFondo },
  }),
);
