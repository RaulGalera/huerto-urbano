import Svg, { Circle, Path } from 'react-native-svg';

export const BANCAL = {
  madera: '#9a6a42',
  tierra: '#4e3323',
  casilla: '#6b4630',
  surco: '#5b3a27',
  piedra: '#8a6348',
  borde: '#8a6348',
  elegida: '#fff1c9',
  mal: '#7d2a22',
  bordeMal: '#ffb4ab',
  texto: '#fff8ee',
};

export default function Tierra({ lado, semilla = 0 }) {
  const surcos = [0.28, 0.54, 0.8].map((y) => {
    const alto = lado * y;
    return `M0 ${alto} Q${lado * 0.25} ${alto - lado * 0.06} ${lado * 0.5} ${alto} T${lado} ${alto}`;
  });
  const piedras = [0, 1, 2, 3].map((i) => [
    (((semilla * 37 + i * 53) % 86) / 100 + 0.07) * lado,
    (((semilla * 61 + i * 29) % 86) / 100 + 0.07) * lado,
  ]);
  return (
    <Svg width={lado} height={lado} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Path d={surcos.join(' ')} stroke={BANCAL.surco} strokeWidth={Math.max(2, lado * 0.07)} fill="none" />
      {piedras.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={Math.max(0.8, lado * 0.018)} fill={BANCAL.piedra} />
      ))}
    </Svg>
  );
}
