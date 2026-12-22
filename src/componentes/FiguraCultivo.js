import { Image } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { MaterialCommunityIcons } from './Icono';
import { iconoCultivo, imagenCultivo } from '../iconosCultivo';
import { hoja } from '../dibujo';

function Raiz({ d, color, brillo, cuello }) {
  return (
    <>
      <Path d={hoja(32, 26, -120, 25, 8)} fill="#3c8a45" />
      <Path d={hoja(32, 26, -60, 25, 8)} fill="#4b9d47" />
      <Path d={hoja(32, 26, -90, 25, 8)} fill="#6cbb4b" />
      <Path d={d} fill={color} />
      {cuello ? <Path d="M14 36 Q16 24 32 24 Q48 24 50 36 Q32 42 14 36 Z" fill={cuello} /> : null}
      <Ellipse cx={24} cy={37} rx={3} ry={5} fill={brillo} />
    </>
  );
}

const REDONDA = 'M32 24 C52 23 54 42 42 50 Q35 54 32 63 Q29 54 22 50 C10 42 12 23 32 24 Z';
const LARGA = 'M22 26 Q32 20 42 26 Q42 44 32 63 Q22 44 22 26 Z';

function Repollo({ fuera, medio, dentro, nervio }) {
  return (
    <>
      <Path d={hoja(32, 56, 200, 30, 16)} fill={fuera} />
      <Path d={hoja(32, 56, -20, 30, 16)} fill={fuera} />
      <Circle cx={32} cy={34} r={21} fill={medio} />
      <Path d="M32 14 Q52 22 46 50 Q30 48 32 14 Z" fill={dentro} />
      <Path d="M32 14 Q12 22 18 50 Q34 48 32 14 Z" fill={dentro} />
      <Path
        d="M32 18 V54 M32 32 L22 24 M32 32 L42 24 M32 43 L21 36 M32 43 L43 36"
        stroke={nervio}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

const PROPIAS = {
  remolacha: () => <Raiz d={REDONDA} color="#9c1f53" brillo="#cf6a95" />,
  nabo: () => <Raiz d={REDONDA} color="#f6f0ea" brillo="#ffffff" cuello="#b45fa0" />,
  chirivia: () => <Raiz d={LARGA} color="#ecd9a6" brillo="#fbf1d3" />,
  col: () => <Repollo fuera="#4b9d47" medio="#86c566" dentro="#a9da86" nervio="#e3f4d2" />,
  lombarda: () => <Repollo fuera="#5b2f73" medio="#7d469a" dentro="#9a62b5" nervio="#dcc3e8" />,
  bruselas: () => (
    <>
      {[
        [20, 24, 11],
        [44, 26, 11],
        [32, 44, 13],
      ].map(([x, y, r]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill="#6cb04c" />
          <Path d={hoja(x, y + r, -115, r * 1.8, r * 0.8)} fill="#9ad177" />
          <Path d={hoja(x, y + r, -65, r * 1.8, r * 0.8)} fill="#86c566" />
        </G>
      ))}
    </>
  ),
  colirrabano: () => (
    <>
      <Path d="M22 34 L14 10 M32 30 V6 M42 34 L50 10" stroke="#6cbb4b" strokeWidth={4} strokeLinecap="round" />
      <Path d={hoja(16, 18, -115, 15, 7)} fill="#3c8a45" />
      <Path d={hoja(32, 16, -90, 15, 7)} fill="#4b9d47" />
      <Path d={hoja(48, 18, -65, 15, 7)} fill="#3c8a45" />
      <Ellipse cx={32} cy={43} rx={21} ry={17} fill="#b5dc95" />
      <Path
        d="M16 42 Q32 34 48 42 M20 50 Q32 44 44 50"
        stroke="#8fbf6c"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  alcachofa: () => (
    <>
      <Path d="M32 46 V62" stroke="#7a9a5a" strokeWidth={7} strokeLinecap="round" />
      <Path d="M32 6 C54 20 54 46 32 52 C10 46 10 20 32 6 Z" fill="#5f8f4e" />
      <Path d={hoja(32, 50, -90, 40, 13)} fill="#a3c585" />
      <Path d={hoja(24, 50, -110, 32, 11)} fill="#7fab66" />
      <Path d={hoja(40, 50, -70, 32, 11)} fill="#7fab66" />
      <Path d={hoja(32, 52, -90, 24, 12)} fill="#8fb975" />
    </>
  ),
  tallos: () => (
    <>
      <Path
        d="M20 58 L16 22 M28 58 L27 18 M36 58 L37 18 M44 58 L48 22"
        stroke="#a9d488"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path d="M20 56 L16 24 M36 56 L37 20" stroke="#d3ecbd" strokeWidth={2} strokeLinecap="round" />
      <Circle cx={15} cy={16} r={8} fill="#3c8a45" />
      <Circle cx={27} cy={11} r={9} fill="#4b9d47" />
      <Circle cx={38} cy={11} r={9} fill="#6cbb4b" />
      <Circle cx={49} cy={16} r={8} fill="#3c8a45" />
    </>
  ),
  cardo: () => (
    <>
      <Path d={hoja(32, 60, -125, 46, 10)} fill="#8fae7a" />
      <Path d={hoja(32, 60, -55, 46, 10)} fill="#8fae7a" />
      <Path d={hoja(32, 60, -145, 32, 8)} fill="#a9c396" />
      <Path d={hoja(32, 60, -35, 32, 8)} fill="#a9c396" />
      <Path d="M32 60 V28" stroke="#c9d9bb" strokeWidth={6} strokeLinecap="round" />
      <Path d="M22 14 L27 26 H37 L42 14 L36 19 L32 9 L28 19 Z" fill="#8d5fc0" />
      <Ellipse cx={32} cy={28} rx={9} ry={8} fill="#6f9a55" />
    </>
  ),
  hinojo: () => (
    <>
      <Path
        d="M26 38 L18 10 M32 36 V6 M38 38 L46 10 M22 22 L12 18 M21 18 L26 10 M32 18 L26 12 M32 18 L38 12 M42 22 L52 18 M43 18 L38 10"
        stroke="#5aa04a"
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M22 32 H42 Q56 44 46 56 Q32 64 18 56 Q8 44 22 32 Z" fill="#eef4dc" />
      <Path d="M27 34 Q18 46 26 58 M37 34 Q46 46 38 58 M32 34 V60" stroke="#bcd49a" strokeWidth={2} fill="none" />
    </>
  ),
  garbanzo: () => (
    <>
      {[
        [21, 25, 12],
        [44, 27, 11],
        [33, 45, 13],
      ].map(([x, y, r]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill="#dcb573" />
          <Path
            d={
              'M' +
              (x - 2) +
              ' ' +
              (y - r - 3) +
              ' L' +
              (x + 5) +
              ' ' +
              (y - r + 4) +
              ' L' +
              (x - 5) +
              ' ' +
              (y - r + 4) +
              ' Z'
            }
            fill="#c99a52"
          />
          <Path
            d={'M' + x + ' ' + (y - r + 4) + ' Q' + (x + 3) + ' ' + y + ' ' + x + ' ' + (y + r - 5)}
            stroke="#b9873f"
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ))}
    </>
  ),
  boniato: () => (
    <G rotation={-30} origin="32, 32">
      <Path d="M4 32 Q16 14 34 17 Q52 19 60 33 Q48 48 30 47 Q14 46 4 32 Z" fill="#b9533a" />
      <Path d="M20 26 h8 M36 24 h7 M28 38 h9 M44 36 h6" stroke="#8f3a28" strokeWidth={2} strokeLinecap="round" />
      <Path d="M16 30 Q24 20 34 21" stroke="#dd8468" strokeWidth={3} strokeLinecap="round" fill="none" />
    </G>
  ),
  esparrago: () => (
    <>
      {[
        [20, 14],
        [44, 14],
        [32, 6],
      ].map(([x, y]) => (
        <G key={x}>
          <Path
            d={
              'M' + (x - 5) + ' 60 V' + (y + 14) + ' Q' + x + ' ' + (y - 10) + ' ' + (x + 5) + ' ' + (y + 14) + ' V60 Z'
            }
            fill="#6cb04c"
          />
          <Path d={hoja(x, y + 18, -90, 14, 4)} fill="#7b5a9a" />
          <Path d={hoja(x, y + 34, -90, 9, 3)} fill="#4b8a3c" />
          <Path d={hoja(x, y + 46, -90, 9, 3)} fill="#4b8a3c" />
        </G>
      ))}
    </>
  ),
  cebollino: () => (
    <>
      <Path
        d="M28 60 Q22 34 12 16 M30 60 Q28 34 24 8 M34 60 Q36 34 40 8 M36 60 Q42 34 52 16 M32 60 V14"
        stroke="#4b9d47"
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={24} cy={10} r={6} fill="#b98ad0" />
      <Circle cx={40} cy={10} r={6} fill="#a873c4" />
    </>
  ),
  guindilla: () => (
    <>
      <Path d="M44 16 Q46 8 54 6" stroke="#4b9d47" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M36 14 Q50 10 52 22 Q50 48 10 58 Q32 42 36 14 Z" fill="#d6362c" />
      <Path d="M43 20 Q42 36 30 46" stroke="#f08a7f" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M35 17 Q43 8 53 19 Q44 22 35 17 Z" fill="#3c8a45" />
    </>
  ),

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
