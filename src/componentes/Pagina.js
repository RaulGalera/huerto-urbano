import { useContext } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Ionicons } from './Icono';
import { colores, estilos, sombra, tam } from '../estilos';
import { useEscritorio } from '../ancho';
import { t } from '../idioma';
import { EVITAR_TECLADO } from '../teclado';

export default function Pagina({ titulo, onCerrar, children, pie, refScroll, ancho = 900 }) {
  const { escritorio } = useEscritorio();
  const margen = useContext(SafeAreaInsetsContext) || { top: 0, bottom: 0 };
  const est = crearEstilos(escritorio, margen);
  return (
    <Modal
      aria-label={titulo}
      visible
      transparent={escritorio}
      animationType={escritorio ? 'fade' : 'none'}
      onRequestClose={onCerrar}
    >
      <KeyboardAvoidingView testID="evita-teclado" style={est.fondo} behavior={EVITAR_TECLADO}>
        {escritorio ? (
          <Pressable accessible={false} focusable={false} aria-hidden style={est.cubrir} onPress={onCerrar} />
        ) : null}
        <View style={[est.ventana, { maxWidth: escritorio ? ancho : undefined }]}>
          <View style={est.barra}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('Volver')}
              onPress={onCerrar}
              style={({ hovered }) => [est.volver, hovered && { backgroundColor: colores.verdeClaro }]}
            >
              <Ionicons name="chevron-back" size={22} color={colores.verde} />
              <Text style={est.volverTexto}>{t('Volver')}</Text>
            </Pressable>
          </View>
          <ScrollView
            ref={refScroll}
            style={est.lista}
            contentContainerStyle={est.contenido}
            keyboardShouldPersistTaps="handled"
            {...(Platform.OS === 'web' && !pie ? { tabIndex: 0, role: 'region', 'aria-label': titulo } : null)}
          >
            <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
              {titulo}
            </Text>
            {children}
          </ScrollView>
          {pie ? (
            <View style={est.pie}>
              <View style={est.pieDentro}>{pie}</View>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function crearEstilos(escritorio, margen) {
  const lado = escritorio ? 28 : 16;
  return StyleSheet.create({
    fondo: escritorio
      ? { flex: 1, backgroundColor: colores.sombra, alignItems: 'center', justifyContent: 'center', padding: 28 }
      : { flex: 1, backgroundColor: colores.fondo },
    cubrir: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    ventana: escritorio
      ? {
          width: '100%',
          maxHeight: '100%',
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: colores.fondo,
          ...sombra(2),
        }
      : { flex: 1 },
    barra: {
      paddingTop: escritorio ? 12 : margen.top + 6,
      paddingHorizontal: lado - 8,
      width: '100%',
      maxWidth: 916,
      alignSelf: 'center',
    },
    volver: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      minHeight: 44,
      paddingLeft: 4,
      paddingRight: 14,
      borderRadius: 14,
    },
    volverTexto: { color: colores.verde, fontSize: tam(16), fontWeight: '700' },
    lista: escritorio ? { flexGrow: 0, flexShrink: 1 } : { flex: 1 },
    contenido: {
      width: '100%',
      maxWidth: 900,
      alignSelf: 'center',
      paddingHorizontal: lado,
      paddingTop: 6,
      paddingBottom: 28 + (escritorio ? 0 : margen.bottom),
    },
    pie: {
      borderTopWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
      paddingHorizontal: lado,
      paddingTop: 12,
      paddingBottom: 12 + (escritorio ? 0 : margen.bottom),
    },
    pieDentro: { width: '100%', maxWidth: 868, alignSelf: 'center' },
  });
}
