import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../Icono';
import { colores, estilos, tam } from '../../estilos';
import { t } from '../../idioma';
import { marcado } from '../../web';

export default function Desplegable({ opciones, valor, onCambio, etiqueta }) {
  const [abierto, setAbierto] = useState(false);
  const elegida = opciones.find((o) => o.valor === valor);
  if (opciones.length === 0) {
    return <Text style={estilos.tarjetaTexto}>{t('No hay opciones. Crea primero el dato necesario.')}</Text>;
  }
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={etiqueta ? etiqueta + ': ' + (elegida ? elegida.texto : t('Elegir')) : undefined}
        aria-expanded={abierto}
        style={[estilos.input, estilos.fila, { justifyContent: 'space-between' }]}
        onPress={() => setAbierto(!abierto)}
      >
        <Text style={{ fontSize: tam(15), color: elegida ? colores.texto : colores.gris }}>
          {elegida ? elegida.texto : t('Elegir')}
        </Text>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={18} color={colores.gris} />
      </Pressable>
      {abierto ? (
        <View
          style={{
            backgroundColor: colores.superficie,
            borderWidth: 1,
            borderColor: colores.borde,
            borderRadius: 14,
            overflow: 'hidden',
            marginTop: 4,
          }}
        >
          {opciones.map((o) => (
            <Pressable
              accessibilityRole="button"
              {...marcado(o.valor === valor)}
              key={o.valor}
              onPress={() => {
                onCambio(o.valor);
                setAbierto(false);
              }}
              style={{
                minHeight: 48,
                justifyContent: 'center',
                paddingHorizontal: 14,
                backgroundColor: o.valor === valor ? colores.verdeClaro : 'transparent',
              }}
            >
              <Text style={{ fontSize: tam(15), color: colores.texto }}>{o.texto}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
