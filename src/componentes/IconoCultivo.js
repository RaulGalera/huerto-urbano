import { View } from 'react-native';
import { iconoCultivo } from '../iconosCultivo';
import FiguraCultivo from './FiguraCultivo';

export default function IconoCultivo({ cultivo, tamano = 40, fondo = true }) {
  const { color } = iconoCultivo(cultivo);
  return (
    <View
      accessible={false}
      aria-hidden
      style={{
        width: tamano,
        height: tamano,
        borderRadius: tamano / 2,
        backgroundColor: fondo ? color + '24' : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <FiguraCultivo cultivo={cultivo} tamano={Math.round(tamano * 0.72)} />
    </View>
  );
}
