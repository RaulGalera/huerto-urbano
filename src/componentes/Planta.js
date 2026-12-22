import { Image, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { MaterialCommunityIcons } from './Icono';
import { iconoCultivo, imagenCultivo } from '../iconosCultivo';
import { formaDe } from '../crecimiento';
import { hoja } from '../dibujo';

const CLARO = '#6cbb4b';
const MEDIO = '#4b9d47';
const OSCURO = '#357a3c';
const PALO = '#a5764a';
const TIERRA = '#7a5236';
const TIERRA_CLARA = '#94694a';

function Hojas({ lista }) {
  return lista.map(([x, y, angulo, largo, ancho, color], i) => (
    <Path key={i} d={hoja(x, y, angulo, largo, ancho)} fill={color} />
  ));
}

function Tallo({ d, color = MEDIO, grosor = 2.5 }) {
  return <Path d={d} stroke={color} strokeWidth={grosor} strokeLinecap="round" fill="none" />;
}

const DIBUJOS = {
  mata: () => (
    <>
      <Tallo d="M32 54 V12" color={PALO} />
      <Tallo d="M32 54 Q30 36 33 20" />
      <Hojas
        lista={[
          [32, 46, 200, 20, 7, OSCURO],
          [32, 46, -20, 20, 7, OSCURO],
          [32, 37, 215, 20, 7, MEDIO],
          [32, 37, -35, 20, 7, MEDIO],
          [32, 28, 220, 16, 6, CLARO],
          [32, 28, -40, 16, 6, CLARO],
          [33, 22, -90, 14, 5, CLARO],
        ]}
      />
    </>
  ),
  rastrera: () => (
    <>
      <Tallo d="M10 52 Q24 38 36 46 T56 48" />
      <Circle cx={18} cy={42} r={10} fill={OSCURO} />
      <Circle cx={46} cy={41} r={10} fill={OSCURO} />
      <Circle cx={32} cy={35} r={12} fill={MEDIO} />
      <Hojas
        lista={[
          [32, 44, -90, 18, 6, CLARO],
          [18, 48, -100, 13, 4, MEDIO],
          [46, 48, -80, 13, 4, MEDIO],
        ]}
      />
      <Circle cx={24} cy={30} r={3.5} fill="#f4c542" />
    </>
  ),
  hoja: () => (
    <Hojas
      lista={[
        [32, 54, 195, 25, 10, OSCURO],
        [32, 54, -15, 25, 10, OSCURO],
        [32, 54, 225, 29, 11, MEDIO],
        [32, 54, -45, 29, 11, MEDIO],
        [32, 54, 250, 30, 10, CLARO],
        [32, 54, -70, 30, 10, CLARO],
        [32, 54, -90, 27, 9, '#8fd065'],
      ]}
    />
  ),
  raiz: () => (
    <Hojas
      lista={[
        [32, 54, 225, 32, 4, OSCURO],
        [32, 54, -45, 32, 4, OSCURO],
        [32, 54, 243, 37, 4, MEDIO],
        [32, 54, -63, 37, 4, MEDIO],
        [32, 54, 258, 40, 4, CLARO],
        [32, 54, -78, 40, 4, CLARO],
        [32, 54, -90, 42, 4, MEDIO],
      ]}
    />
  ),
  trepadora: () => (
    <>
      <Tallo d="M22 55 L32 8 L42 55" color={PALO} grosor={2} />
      <Tallo d="M32 54 Q18 46 32 38 T32 24 T32 12" />
      <Hojas
        lista={[
          [27, 47, 190, 14, 6, OSCURO],
          [36, 42, -10, 14, 6, OSCURO],
          [30, 36, 200, 14, 6, MEDIO],
          [34, 30, -20, 14, 6, MEDIO],
          [31, 22, 205, 12, 5, CLARO],
          [33, 17, -30, 12, 5, CLARO],
        ]}
      />
    </>
  ),
  cabeza: () => (
    <>
      <Hojas
        lista={[
          [32, 54, 200, 27, 9, OSCURO],
          [32, 54, -20, 27, 9, OSCURO],
          [32, 54, 230, 29, 9, MEDIO],
          [32, 54, -50, 29, 9, MEDIO],
        ]}
      />
      <Circle cx={26} cy={38} r={7} fill={CLARO} />
      <Circle cx={38} cy={38} r={7} fill={CLARO} />
      <Circle cx={32} cy={32} r={8} fill={CLARO} />
    </>
  ),
};

const FRUTOS = {
  mata: [
    [12, 34, 22],
    [32, 26, 22],
  ],
  rastrera: [[20, 32, 26]],
  trepadora: [
    [10, 26, 22],
    [32, 34, 22],
  ],
  hoja: [[17, 26, 30]],
  raiz: [[18, 30, 28]],
  cabeza: [[17, 26, 30]],
};

export default function Planta({ cultivo, fase = 'lista', tamano = 56, tierra = true, estilo }) {
  const forma = formaDe(cultivo);
  const Dibujo = DIBUJOS[forma];
  const { icono, color, imagen } = iconoCultivo(cultivo);
  const fuente = imagen === 'brote' ? null : imagenCultivo(imagen);
  const frutos = fase === 'lista' ? FRUTOS[forma] : fase === 'casi' ? FRUTOS[forma].slice(0, 1) : [];
  const escala = (tamano / 64) * (fase === 'casi' ? 0.75 : 1);
  return (
    <View
      accessible={false}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      testID={'planta-' + fase}
      style={[{ width: tamano, height: tamano, pointerEvents: 'none' }, estilo]}
    >
      <Svg width={tamano} height={tamano} viewBox="0 0 64 64">
        {tierra ? <Ellipse cx={32} cy={56} rx={25} ry={6} fill={TIERRA} /> : null}
        {tierra ? <Ellipse cx={32} cy={54.5} rx={16} ry={3} fill={TIERRA_CLARA} /> : null}
        {fase === 'semilla' ? (
          <>
            <Path d={hoja(32, 53, -90, 16, 9)} fill="#e0b57a" />
            <Path d="M32 51 Q30 45 32 40" stroke="#a87a43" strokeWidth={1.5} strokeLinecap="round" fill="none" />
          </>
        ) : null}
        {fase === 'brote' ? (
          <>
            <Tallo d="M32 54 Q31 44 32 36" grosor={3} />
            <Hojas
              lista={[
                [32, 38, 210, 17, 8, MEDIO],
                [32, 38, -30, 17, 8, CLARO],
              ]}
            />
          </>
        ) : null}
        {['planta', 'casi', 'lista'].includes(fase) ? <Dibujo /> : null}
      </Svg>
      {frutos.map(([x, y, lado], i) => {
        const caja = { position: 'absolute', left: (x / 64) * tamano, top: (y / 64) * tamano };
        const medida = Math.round(lado * escala);
        return fuente ? (
          <Image
            key={i}
            source={fuente}
            accessible={false}
            resizeMode="contain"
            style={[caja, { width: medida, height: medida }]}
          />
        ) : (
          <View key={i} style={caja}>
            <MaterialCommunityIcons name={icono} size={medida} color={color} />
          </View>
        );
      })}
    </View>
  );
}
