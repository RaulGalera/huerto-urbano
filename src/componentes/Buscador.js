import { Pressable, TextInput, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam } from '../estilos';
import { t } from '../idioma';

export default function Buscador({ valor, onCambiar, texto, style }) {
  return (
    <View dataSet={{ caja: '' }} style={[estilos.fila, estilos.input, { gap: 8 }, style]}>
      <Ionicons name="search" size={18} color={colores.gris} />
      <TextInput
        style={{ flex: 1, minWidth: 0, minHeight: 44, fontSize: tam(15), color: colores.texto }}
        value={valor}
        onChangeText={onCambiar}
        accessibilityLabel={texto}
        placeholder={texto}
        placeholderTextColor={colores.gris}
      />
      {valor ? (
        <Pressable
          onPress={() => onCambiar('')}
          accessibilityRole="button"
          accessibilityLabel={t('Borrar búsqueda')}
          style={{ width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="close-circle" size={22} color={colores.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}
