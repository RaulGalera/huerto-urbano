import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colores } from '../estilos';
import { hoja } from '../dibujo';

const VERDE = '#4b9d47';
const VERDE_CLARO = '#6cbb4b';
const TIERRA = '#7a5236';
const MADERA = '#b8804f';
const MADERA_OSCURA = '#8f5f38';
const AZUL = '#4fa3d1';
const MIEL = '#f0c35a';
const ROJO = '#d9583f';

function Brote({ x, y, alto = 18 }) {
  return (
    <G>
      <Path d={`M${x} ${y} V${y - alto}`} stroke={VERDE} strokeWidth={3} strokeLinecap="round" />
      <Path d={hoja(x, y - alto + 3, 210, 16, 7)} fill={VERDE} />
      <Path d={hoja(x, y - alto + 3, -30, 16, 7)} fill={VERDE_CLARO} />
    </G>
  );
}

const DIBUJOS = {
  siembras: () => (
    <>
      <Ellipse cx={90} cy={112} rx={66} ry={9} fill={TIERRA} />
      <Brote x={62} y={108} alto={16} />
      <Brote x={92} y={108} alto={26} />
      <Brote x={122} y={108} alto={36} />
      <Path d="M22 34 h36 l4 8 v38 h-44 v-38 Z" fill={MIEL} />
      <Rect x={22} y={26} width={36} height={9} rx={3} fill={MADERA} />
      <Path d={hoja(40, 72, -90, 24, 11)} fill={VERDE} />
    </>
  ),
  riegos: () => (
    <>
      <Ellipse cx={90} cy={114} rx={62} ry={7} fill={TIERRA} />
      <Path d="M112 50 a24 24 0 0 1 24 28 l-8 14" stroke={AZUL} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Path d="M76 46 h48 l6 50 h-60 Z" fill={AZUL} />
      <Rect x={72} y={42} width={56} height={9} rx={4} fill="#2f7fab" />
      <Path d="M74 84 L46 52" stroke={AZUL} strokeWidth={9} strokeLinecap="round" />
      <Path d="M36 56 L54 42" stroke="#2f7fab" strokeWidth={8} strokeLinecap="round" />
      <Path
        d="M34 66 v8 M24 74 v8 M42 78 v8 M30 88 v8"
        stroke={AZUL}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Brote x={34} y={112} alto={12} />
    </>
  ),
  cosechas: () => (
    <>
      <Path d="M48 62 a42 40 0 0 1 84 0" stroke={MADERA_OSCURA} strokeWidth={6} fill="none" />
      <Circle cx={68} cy={58} r={14} fill={ROJO} />
      <Path d={hoja(68, 46, -60, 11, 4)} fill={VERDE} />
      <Path d="M88 66 L100 30 L112 66 Z" fill="#ef8a1f" />
      <Path d={hoja(100, 34, -110, 18, 5)} fill={VERDE} />
      <Path d={hoja(100, 34, -70, 18, 5)} fill={VERDE_CLARO} />
      <Circle cx={122} cy={60} r={12} fill={MIEL} />
      <Path d="M36 64 h108 l-12 48 h-84 Z" fill={MADERA} />
      <Path d="M39 78 h102 M43 94 h94" stroke={MADERA_OSCURA} strokeWidth={4} />
    </>
  ),
  temporadas: () => (
    <>
      <Rect x={42} y={30} width={96} height={84} rx={12} fill="#fffaf0" stroke={MADERA} strokeWidth={4} />
      <Path d="M42 42 a12 12 0 0 1 12 -12 h72 a12 12 0 0 1 12 12 v10 h-96 Z" fill={VERDE} />
      <Path d="M62 22 v16 M118 22 v16" stroke={MADERA_OSCURA} strokeWidth={6} strokeLinecap="round" />
      <Circle cx={66} cy={72} r={9} fill={MIEL} />
      <Path d={hoja(90, 82, -90, 20, 8)} fill={VERDE_CLARO} />
      <Path d={hoja(114, 82, -90, 20, 8)} fill="#d9772f" />
      <Path d="M58 98 h64" stroke="#d9cdb8" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  parcelas: () => (
    <>
      <Path d="M26 82 L48 60 H132 L154 82 Z" fill={TIERRA} />
      <Path d="M44 78 L58 64 M76 78 L82 64 M106 78 L102 64 M138 78 L124 64" stroke="#94694a" strokeWidth={4} />
      <Rect x={22} y={82} width={136} height={26} rx={4} fill={MADERA} />
      <Path d="M22 95 h136" stroke={MADERA_OSCURA} strokeWidth={3} />
      <Brote x={60} y={74} alto={22} />
      <Brote x={92} y={74} alto={30} />
      <Brote x={122} y={74} alto={22} />
    </>
  ),
  plagas: () => (
    <>
      <Path d={hoja(20, 104, -24, 142, 46)} fill={VERDE_CLARO} />
      <Path d="M24 102 L146 48" stroke={VERDE} strokeWidth={3} />
      <Circle cx={74} cy={58} r={9} fill="#2b2b2b" />
      <Circle cx={90} cy={68} r={20} fill={ROJO} />
      <Path d="M80 51 L100 85" stroke="#2b2b2b" strokeWidth={3} />
      <Circle cx={83} cy={72} r={3.5} fill="#2b2b2b" />
      <Circle cx={97} cy={62} r={3.5} fill="#2b2b2b" />
    </>
  ),
  semillas: () => (
    <>
      <Path d="M40 40 h42 v66 h-42 Z" fill={MIEL} />
      <Rect x={40} y={32} width={42} height={11} rx={3} fill={MADERA} />
      <Path d={hoja(61, 88, -90, 28, 13)} fill={VERDE} />
      <Path d="M94 48 h42 v58 h-42 Z" fill={VERDE_CLARO} />
      <Rect x={94} y={40} width={42} height={11} rx={3} fill={MADERA_OSCURA} />
      <Circle cx={115} cy={78} r={12} fill={ROJO} />
      <Path d={hoja(115, 68, -60, 10, 4)} fill={VERDE} />
      <Ellipse cx={64} cy={115} rx={5} ry={3} fill={TIERRA} />
      <Ellipse cx={86} cy={118} rx={5} ry={3} fill={TIERRA} />
      <Ellipse cx={110} cy={115} rx={5} ry={3} fill={TIERRA} />
    </>
  ),
  busqueda: () => (
    <>
      <Ellipse cx={90} cy={112} rx={56} ry={7} fill={TIERRA} />
      <Brote x={82} y={108} alto={34} />
      <Circle cx={84} cy={64} r={32} fill="#ffffff" opacity={0.45} />
      <Circle cx={84} cy={64} r={32} stroke={MADERA_OSCURA} strokeWidth={6} fill="none" />
      <Path d="M108 88 L130 108" stroke={MADERA_OSCURA} strokeWidth={10} strokeLinecap="round" />
    </>
  ),
};

export default function Dibujo({ tipo, ancho = 180 }) {
  const Escena = DIBUJOS[tipo] || DIBUJOS.siembras;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      testID={'dibujo-' + tipo}
      style={{ pointerEvents: 'none' }}
    >
      <Svg width={ancho} height={(ancho * 130) / 180} viewBox="0 0 180 130">
        <Ellipse cx={90} cy={68} rx={86} ry={60} fill={colores.verdeClaro} />
        <Escena />
      </Svg>
    </View>
  );
}
