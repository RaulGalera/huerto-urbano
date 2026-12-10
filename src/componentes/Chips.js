import { Pressable, Text } from 'react-native';
import { estiloChip } from '../estilos';
import FilaChips from './FilaChips';

export default function Chips({ opciones, valor, onCambiar, abajo = 14 }) {
  return (
    <FilaChips style={{ flexGrow: 0, marginBottom: abajo }} contentContainerStyle={{ gap: 8 }}>
      {opciones.map((f) => {
        const e = estiloChip(f.id === valor);
        return (
          <Pressable
            accessibilityRole="button"
            aria-selected={f.id === valor}
            key={f.id}
            style={e.caja}
            onPress={() => onCambiar(f.id)}
          >
            <Text style={e.texto}>{f.texto}</Text>
          </Pressable>
        );
      })}
    </FilaChips>
  );
}
