import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, sombra, tam, porTema } from '../estilos';
import { t } from '../idioma';

const DURACION = { normal: 3500, deshacer: 9000 };
const NotificacionContext = createContext({ notificar: () => {} });

export function useNotificacion() {
  return useContext(NotificacionContext);
}

export function NotificacionProvider({ children }) {
  const est = crearEstilos();
  const [actual, setActual] = useState(null);
  const notificar = useCallback((texto, deshacer) => setActual({ texto, deshacer }), []);
  const valor = useMemo(() => ({ notificar }), [notificar]);
  useEffect(() => {
    if (!actual) return undefined;
    const reloj = setTimeout(() => setActual(null), actual.deshacer ? DURACION.deshacer : DURACION.normal);
    return () => clearTimeout(reloj);
  }, [actual]);

  function deshacer() {
    actual.deshacer();
    setActual({ texto: t('Deshecho') });
  }

  return (
    <NotificacionContext.Provider value={valor}>
      <View style={est.lleno}>
        <View style={est.lleno}>{children}</View>
        <View role="status" accessibilityLiveRegion="polite" aria-live="polite" style={est.zona}>
          {actual ? (
            <View style={est.caja}>
              <Ionicons name="checkmark-circle" size={22} color={colores.heroSuave} />
              <Text style={est.texto}>{actual.texto}</Text>
              {actual.deshacer ? (
                <Pressable accessibilityRole="button" onPress={deshacer} style={est.boton}>
                  <Text style={est.botonTexto}>{t('Deshacer')}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    </NotificacionContext.Provider>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    zona: { alignItems: 'center', paddingHorizontal: 16 },
    caja: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 52,
      marginVertical: 8,
      maxWidth: 520,
      paddingLeft: 16,
      paddingRight: 8,
      borderRadius: 16,
      backgroundColor: colores.heroFondo,
      ...sombra(2),
    },
    texto: { flexShrink: 1, color: colores.heroTexto, fontSize: tam(15), fontWeight: '600', paddingRight: 8 },
    boton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
    botonTexto: {
      color: colores.heroTexto,
      fontSize: tam(15),
      fontWeight: '800',
      textDecorationLine: 'underline',
    },
  }),
);
