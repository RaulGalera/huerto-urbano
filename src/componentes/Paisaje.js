import { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colores } from '../estilos';
import { apagar, CAMPO, coloresCielo } from '../paisaje';
import { colina } from '../dibujo';
import { NATIVO, useAnimar } from '../movimiento';
import Planta from './Planta';

const CAPA = { position: 'absolute', left: 0, right: 0, top: 0 };

function useEntrada(duracion, veces = 1) {
  const animar = useAnimar();
  const valor = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!animar) {
      valor.setValue(1);
      return undefined;
    }
    valor.setValue(0);
    const paso = Animated.timing(valor, {
      toValue: 1,
      duration: duracion,
      easing: veces > 1 ? Easing.linear : Easing.out(Easing.cubic),
      useNativeDriver: NATIVO,
    });
    const todo = veces > 1 ? Animated.loop(paso, { iterations: veces }) : paso;
    todo.start();
    return () => todo.stop();
  }, [animar, duracion, veces, valor]);
  return valor;
}

function Nube({ x, y, escala = 1, color }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={13 * escala} fill={color} />
      <Circle cx={x + 16 * escala} cy={y - 7 * escala} r={16 * escala} fill={color} />
      <Circle cx={x + 34 * escala} cy={y} r={13 * escala} fill={color} />
      <Rect x={x} y={y} width={34 * escala} height={13 * escala} fill={color} />
    </G>
  );
}

function Astro({ ancho, noche }) {
  const entrada = useEntrada(1400);
  const x = ancho * 0.8;
  const subir = entrada.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });
  return (
    <Animated.View style={[CAPA, { transform: [{ translateY: subir }] }]}>
      <Svg width={ancho} height={100}>
        {noche ? (
          <>
            <Circle cx={x} cy={38} r={18} fill="#f4efd8" />
            <Circle cx={x - 6} cy={33} r={3.5} fill="#ddd5b4" />
            <Circle cx={x + 6} cy={43} r={2.5} fill="#ddd5b4" />
          </>
        ) : (
          <>
            <Circle cx={x} cy={40} r={32} fill="#ffe08a" opacity={0.35} />
            <Circle cx={x} cy={40} r={21} fill="#ffcf4d" />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}

function Estrellas({ ancho }) {
  const puntos = Array.from({ length: Math.min(40, Math.round(ancho / 22)) }, (_, i) => [
    ((i * 0.618034) % 1) * ancho,
    ((i * 0.7548777) % 1) * 72 + 4,
    i % 3 ? 1 : 1.7,
  ]);
  return puntos.map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#fdf8e3" opacity={0.85} />);
}

function Nubes({ ancho, cielo, noche }) {
  const entrada = useEntrada(3500);
  const mover = entrada.interpolate({ inputRange: [0, 1], outputRange: [-46, 0] });
  const cargado = cielo !== 'despejado';
  const color = noche ? '#5a6f88' : cielo === 'tormenta' ? '#7d8b95' : cielo === 'lluvia' ? '#d2dbdf' : '#ffffff';
  const cuantas = Math.max(1, Math.round(ancho / (cargado ? 130 : 330)));
  return (
    <Animated.View style={[CAPA, { transform: [{ translateX: mover }] }]}>
      <Svg width={ancho} height={100}>
        {Array.from({ length: cuantas }, (_, i) => (
          <Nube
            key={i}
            x={(i + 0.15) * (ancho / cuantas) + (i % 2) * 14}
            y={i % 2 ? 34 : 58}
            escala={i % 2 ? 0.8 : 1}
            color={color}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

function Caida({ ancho, alto, nieve }) {
  const entrada = useEntrada(nieve ? 4500 : 900, nieve ? 1 : 5);
  const bajar = entrada.interpolate({ inputRange: [0, 1], outputRange: [-alto, 0] });
  const cuantas = Math.min(90, Math.round(ancho / 9));
  const gotas = Array.from({ length: cuantas }, (_, i) => [(i * 47 + 5) % ancho, (i * 29) % alto]);
  return (
    <Animated.View style={[CAPA, { transform: [{ translateY: bajar }] }]}>
      <Svg width={ancho} height={alto * 2}>
        {[0, alto].map((salto) =>
          gotas.map(([x, y], i) =>
            nieve ? (
              <Circle key={salto + '-' + i} cx={x} cy={y + salto} r={i % 3 ? 1.6 : 2.4} fill="#ffffff" />
            ) : (
              <Path
                key={salto + '-' + i}
                d={'M' + x + ' ' + (y + salto) + ' l-2 9'}
                stroke="#e6f3fb"
                strokeWidth={1.5}
                strokeLinecap="round"
                opacity={0.8}
              />
            ),
          ),
        )}
      </Svg>
    </Animated.View>
  );
}

function Arbol({ x, y, campo, tono }) {
  return (
    <G>
      <Path
        d={`M${x} ${y} V${y - 34} M${x} ${y - 18} l-11 -13 M${x} ${y - 22} l11 -13`}
        stroke={tono('#7a5236')}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      {campo.copa ? (
        <>
          <Circle cx={x - 12} cy={y - 36} r={14} fill={tono(campo.copa)} />
          <Circle cx={x + 13} cy={y - 36} r={14} fill={tono(campo.copa)} />
          <Circle cx={x} cy={y - 48} r={16} fill={tono(campo.copa2)} />
        </>
      ) : (
        <Ellipse cx={x} cy={y} rx={13} ry={3} fill={tono('#ffffff')} />
      )}
    </G>
  );
}

function Caseta({ x, y, noche, nevada, tono }) {
  return (
    <G>
      <Rect x={x} y={y - 26} width={36} height={28} fill={tono('#b5704a')} />
      <Path
        d={`M${x - 5} ${y - 24} L${x + 18} ${y - 42} L${x + 41} ${y - 24} Z`}
        fill={tono(nevada ? '#ffffff' : '#7d4530')}
      />
      <Rect x={x + 6} y={y - 16} width={10} height={18} fill={tono('#6a3d28')} />
      <Rect x={x + 22} y={y - 17} width={9} height={9} fill={noche ? '#ffd66b' : '#d8ecf2'} />
    </G>
  );
}

const GENERICAS = [{ fase: 'brote' }, { fase: 'brote' }, { fase: 'brote' }, { fase: 'brote' }];

export default function Paisaje({ estacion, momento, cielo = 'despejado', plantas = [], alto = 168 }) {
  const id = 'cielo' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [ancho, setAncho] = useState(360);
  const noche = momento === 'noche';
  const campo = CAMPO[estacion];
  const tono = noche ? apagar : (color) => color;
  const [arriba, abajo] = coloresCielo(estacion, momento, cielo);
  const cubierto = ['lluvia', 'tormenta', 'nieve', 'niebla'].includes(cielo);
  const nieva = cielo === 'nieve';
  const suelo = alto - 26;
  const lista = plantas.length ? plantas.slice(0, 6) : GENERICAS;
  const hueco = Math.min(70, (ancho - 24) / lista.length);
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      testID={'paisaje-' + estacion + '-' + momento + '-' + cielo}
      onLayout={(e) => {
        const nuevo = Math.round(e.nativeEvent.layout.width);
        if (nuevo > 0) setAncho(nuevo);
      }}
      style={{ height: alto, overflow: 'hidden', backgroundColor: abajo, pointerEvents: 'none' }}
    >
      <Svg width={ancho} height={alto} style={CAPA}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={arriba} />
            <Stop offset="1" stopColor={abajo} />
          </LinearGradient>
        </Defs>
        <Rect width={ancho} height={alto} fill={`url(#${id})`} />
        {noche && !cubierto ? <Estrellas ancho={ancho} /> : null}
      </Svg>
      {cubierto ? null : <Astro ancho={ancho} noche={noche} />}
      <Nubes ancho={ancho} cielo={cielo} noche={noche} />
      <Svg width={ancho} height={alto} style={CAPA}>
        <Path d={colina(ancho, alto, alto - 62, ancho > 700 ? 6 : 3)} fill={tono(campo.lejos)} />
        <Path d={colina(ancho, alto, alto - 42, ancho > 700 ? 4 : 2)} fill={tono(campo.cerca)} />
        <Caseta x={ancho * 0.1} y={alto - 42} noche={noche} nevada={nieva || estacion === 'invierno'} tono={tono} />
        <Arbol x={ancho * 0.68} y={alto - 44} campo={campo} tono={tono} />
        {ancho > 500 ? <Arbol x={ancho * 0.36} y={alto - 48} campo={campo} tono={tono} /> : null}
        {ancho > 700 ? <Arbol x={ancho * 0.9} y={alto - 42} campo={campo} tono={tono} /> : null}
        {cielo === 'niebla' ? <Rect width={ancho} height={alto} fill="#e9eef0" opacity={0.45} /> : null}
        <Path d={`M0 ${suelo} Q${ancho / 2} ${suelo - 14} ${ancho} ${suelo} V${alto} H0 Z`} fill={colores.heroFondo} />
      </Svg>
      {['lluvia', 'tormenta', 'nieve'].includes(cielo) ? <Caida ancho={ancho} alto={alto} nieve={nieva} /> : null}
      <View
        style={{ position: 'absolute', left: 12, right: 12, bottom: 2, flexDirection: 'row', justifyContent: 'center' }}
      >
        {lista.map((p, i) => (
          <View key={i} style={{ width: hueco, alignItems: 'center' }}>
            <Planta cultivo={p.cultivo} fase={p.fase} tamano={Math.min(54, hueco)} />
          </View>
        ))}
      </View>
    </View>
  );
}
