import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { NATIVO, useAnimar } from '../movimiento';

export default function Transicion({ children, distancia = 14 }) {
  const animar = useAnimar();
  const y = useRef(new Animated.Value(animar ? distancia : 0)).current;
  useEffect(() => {
    if (!animar) {
      y.setValue(0);
      return undefined;
    }
    const paso = Animated.timing(y, {
      toValue: 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVO,
    });
    paso.start();
    return () => paso.stop();
  }, [animar, y]);
  return <Animated.View style={{ flex: 1, transform: [{ translateY: y }] }}>{children}</Animated.View>;
}
