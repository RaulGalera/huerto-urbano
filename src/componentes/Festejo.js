import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colores, sombra, tam, porTema } from '../estilos';
import { hoja } from '../dibujo';
import { t } from '../idioma';
import { NATIVO, useAnimar } from '../movimiento';
import Planta from './Planta';

const FestejoContext = createContext({ festejar: () => {} });
const DURACION = { riego: 1500, cosecha: 2800 };
const GOTA = 'M10 1 Q18 12 18 18 A8 8 0 0 1 2 18 Q2 12 10 1 Z';
const COLORES_HOJA = ['#6cbb4b', '#f0c35a', '#e38b5f', '#95d5b2'];

export function useFestejo() {
  return useContext(FestejoContext);
}

function Caen({ tipo }) {
  const avance = useRef(new Animated.Value(0)).current;
  const [alto, setAlto] = useState(0);
  const cuantas = tipo === 'riego' ? 16 : 22;
  useEffect(() => {
    if (!alto) return undefined;
    const paso = Animated.timing(avance, {
      toValue: 1,
      duration: DURACION[tipo] - 200,
      easing: Easing.linear,
      useNativeDriver: NATIVO,
    });
    paso.start();
    return () => paso.stop();
  }, [alto, avance, tipo]);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setAlto(e.nativeEvent.layout.height)}>
      {alto
        ? Array.from({ length: cuantas }, (_, i) => {
            const sale = ((i * 7) % cuantas) / cuantas / 2.5;
            const rango = [0, sale, Math.min(1, sale + 0.6), 1.01];
            const y = avance.interpolate({ inputRange: rango, outputRange: [-40, -40, alto + 40, alto + 40] });
            const giro = avance.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', i % 2 ? '320deg' : '-320deg'],
            });
            return (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute',
                  left: ((i + 0.5) / cuantas) * 100 + '%',
                  transform: tipo === 'riego' ? [{ translateY: y }] : [{ translateY: y }, { rotate: giro }],
                }}
              >
                <Svg width={20} height={28}>
                  <Path
                    d={tipo === 'riego' ? GOTA : hoja(10, 26, -90, 24, 11)}
                    fill={tipo === 'riego' ? '#4fa3d1' : COLORES_HOJA[i % COLORES_HOJA.length]}
                  />
                </Svg>
              </Animated.View>
            );
          })
        : null}
    </View>
  );
}

export function FestejoProvider({ children }) {
  const est = crearEstilos();
  const animar = useAnimar();
  const [actual, setActual] = useState(null);
  const festejar = useCallback((tipo, cultivo) => setActual((a) => ({ tipo, cultivo, vez: a ? a.vez + 1 : 1 })), []);
  const valor = useMemo(() => ({ festejar }), [festejar]);
  useEffect(() => {
    if (!actual) return undefined;
    const reloj = setTimeout(() => setActual(null), DURACION[actual.tipo]);
    return () => clearTimeout(reloj);
  }, [actual]);
  return (
    <FestejoContext.Provider value={valor}>
      <View style={est.lleno}>
        {children}
        <View style={est.encima}>
          {actual && animar ? (
            <View
              aria-hidden
              importantForAccessibility="no-hide-descendants"
              testID={'festejo-' + actual.tipo}
              style={StyleSheet.absoluteFill}
            >
              <Caen key={actual.vez} tipo={actual.tipo} />
            </View>
          ) : null}
          <View role="status" accessibilityLiveRegion="polite" aria-live="polite" style={est.zona}>
            {actual && actual.tipo === 'cosecha' ? (
              <View style={est.cartel}>
                <Planta cultivo={actual.cultivo} tamano={56} />
                <Text style={est.texto}>{t('¡Buena cosecha!')}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </FestejoContext.Provider>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    encima: { ...StyleSheet.absoluteFill, overflow: 'hidden', pointerEvents: 'none' },
    zona: { position: 'absolute', top: '34%', left: 16, right: 16, alignItems: 'center' },
    cartel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colores.superficie,
      borderWidth: 2,
      borderColor: colores.verde,
      borderRadius: 24,
      paddingVertical: 14,
      paddingHorizontal: 22,
      ...sombra(2),
    },
    texto: { fontSize: tam(20), fontWeight: '800', color: colores.texto },
  }),
);
