import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { iconoCultivo } from '../iconosCultivo';

export default function IconoCultivo({ cultivo, tamano = 40 }) {
  const { icono, color } = iconoCultivo(cultivo);
  return (
    <View
      accessible={false}
      style={{
        width: tamano,
        height: tamano,
        borderRadius: tamano / 2,
        backgroundColor: color + '24',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MaterialCommunityIcons name={icono} size={Math.round(tamano * 0.58)} color={color} />
    </View>
  );
}
