import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam } from '../estilos';
import { conEspacio } from '../web';

export default function Casilla({ marcada, onCambiar, texto, error }) {
  const color = error ? colores.rojo : marcada ? colores.verde : colores.gris;
  return (
    <View>
      <Pressable
        onPress={() => onCambiar(!marcada)}
        {...conEspacio(() => onCambiar(!marcada))}
        accessibilityRole="checkbox"
        aria-checked={marcada}
        aria-invalid={error ? true : undefined}
        accessibilityLabel={texto}
        accessibilityHint={error || undefined}
        style={[estilos.fila, { gap: 10, minHeight: 44, paddingVertical: 10, alignItems: 'flex-start' }]}
      >
        <Ionicons name={marcada ? 'checkbox' : 'square-outline'} size={24} color={color} />
        <Text style={{ flex: 1, fontSize: tam(15), color: colores.texto, lineHeight: tam(22) }}>{texto}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={{ color: colores.rojo, fontSize: tam(13), marginLeft: 34 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
