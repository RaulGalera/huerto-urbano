import { Image, View } from 'react-native';
import { MaterialCommunityIcons } from './Icono';
import { iconoCultivo, imagenCultivo } from '../iconosCultivo';

export default function IconoCultivo({ cultivo, tamano = 40 }) {
  const { icono, color, imagen } = iconoCultivo(cultivo);
  const fuente = imagenCultivo(imagen);
  return (
    <View
      accessible={false}
      aria-hidden
      style={{
        width: tamano,
        height: tamano,
        borderRadius: tamano / 2,
        backgroundColor: color + '24',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {fuente ? (
        <Image
          source={fuente}
          accessible={false}
          style={{ width: Math.round(tamano * 0.72), height: Math.round(tamano * 0.72) }}
          resizeMode="contain"
        />
      ) : (
        <MaterialCommunityIcons name={icono} size={Math.round(tamano * 0.58)} color={color} />
      )}
    </View>
  );
}
