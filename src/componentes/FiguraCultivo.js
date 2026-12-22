import { Image } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { MaterialCommunityIcons } from './Icono';
import { iconoCultivo, imagenCultivo } from '../iconosCultivo';
import { hoja } from '../dibujo';

const PROPIAS = {
  rabano: () => (
    <>
      <Path d={hoja(32, 28, -125, 26, 9)} fill="#3c8a45" />
      <Path d={hoja(32, 28, -55, 26, 9)} fill="#4b9d47" />
      <Path d={hoja(32, 28, -90, 27, 9)} fill="#6cbb4b" />
      <Path d="M32 25 C50 24 52 42 40 51 Q35 55 32 63 Q29 55 24 51 C12 42 14 24 32 25 Z" fill="#d6336c" />
      <Path d="M40 51 Q35 55 32 63 Q29 55 24 51 Q32 55 40 51 Z" fill="#fbe4ec" />
      <Ellipse cx={24} cy={35} rx={3} ry={5} fill="#f08bb0" />
    </>
  ),
  calabaza: () => (
    <>
      <Path d="M31 20 Q30 10 38 7" stroke="#5b8a3a" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Ellipse cx={17} cy={39} rx={13} ry={18} fill="#d9730f" />
      <Ellipse cx={47} cy={39} rx={13} ry={18} fill="#d9730f" />
      <Ellipse cx={25} cy={39} rx={12} ry={20} fill="#ee8c22" />
      <Ellipse cx={39} cy={39} rx={12} ry={20} fill="#ee8c22" />
      <Ellipse cx={32} cy={39} rx={8} ry={21} fill="#f9a63f" />
      <Path d={hoja(34, 18, 10, 18, 7)} fill="#4b9d47" />
    </>
  ),
  calabacin: () => (
    <G rotation={-40} origin="32, 32">
      <Rect x={8} y={22} width={46} height={20} rx={10} fill="#2f7d3b" />
      <Rect x={12} y={26} width={38} height={3} rx={1.5} fill="#7fbf5f" />
      <Rect x={12} y={34} width={38} height={3} rx={1.5} fill="#5aa04a" />
      <Path d="M52 28 L61 26 V38 L52 36 Z" fill="#a9c76b" />
    </G>
  ),
  puerro: () => (
    <>
      <Path d={hoja(32, 32, -115, 32, 7)} fill="#357a3c" />
      <Path d={hoja(32, 32, -65, 32, 7)} fill="#4b9d47" />
      <Path d={hoja(32, 34, -90, 33, 7)} fill="#6cbb4b" />
      <Path d="M26 27 H38 L37 40 H27 Z" fill="#a8d58a" />
      <Path d="M27 38 H37 L39 54 Q32 59 25 54 Z" fill="#f4f1df" />
      <Path d="M28 56 L26 62 M32 57 V63 M36 56 L38 62" stroke="#c9b78d" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  coliflor: () => (
    <>
      <Path d={hoja(32, 58, 205, 31, 15)} fill="#357a3c" />
      <Path d={hoja(32, 58, -25, 31, 15)} fill="#357a3c" />
      <Circle cx={20} cy={32} r={11} fill="#efe6c8" />
      <Circle cx={44} cy={32} r={11} fill="#efe6c8" />
      <Circle cx={32} cy={36} r={14} fill="#f7f1dc" />
      <Circle cx={26} cy={22} r={10} fill="#f7f1dc" />
      <Circle cx={39} cy={22} r={10} fill="#fffaf0" />
      <Path d={hoja(32, 60, 225, 36, 12)} fill="#6cbb4b" />
      <Path d={hoja(32, 60, -45, 36, 12)} fill="#4b9d47" />
    </>
  ),
};

export default function FiguraCultivo({ cultivo, tamano }) {
  const { icono, color, imagen, dibujo } = iconoCultivo(cultivo);
  const Propia = PROPIAS[dibujo];
  if (Propia)
    return (
      <Svg width={tamano} height={tamano} viewBox="0 0 64 64" testID={'figura-' + dibujo}>
        <Propia />
      </Svg>
    );
  const fuente = imagenCultivo(imagen);
  if (fuente)
    return <Image source={fuente} accessible={false} style={{ width: tamano, height: tamano }} resizeMode="contain" />;
  return <MaterialCommunityIcons name={icono} size={tamano} color={color} />;
}
