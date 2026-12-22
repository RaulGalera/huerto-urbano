import { View } from 'react-native';
import { colores } from '../estilos';

export default function BarraCrecer({ avance }) {
  if (avance === null || avance === undefined) return null;
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      testID="barra-crecer"
      style={{ height: 8, borderRadius: 4, backgroundColor: colores.grisClaro, marginTop: 10, overflow: 'hidden' }}
    >
      <View
        style={{
          width: Math.max(4, Math.round(avance * 100)) + '%',
          height: 8,
          borderRadius: 4,
          backgroundColor: avance >= 1 ? colores.terracota : colores.verde,
        }}
      />
    </View>
  );
}
