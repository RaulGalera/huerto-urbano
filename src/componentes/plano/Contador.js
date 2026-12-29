import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../Icono';
import { colores, estilos, tam, porTema } from '../../estilos';
import { LADO_MAX, LADO_MIN } from '../../plano';

export default function Contador({ texto, valor, onCambiar, menos, mas }) {
  const est = crearEstilos();
  return (
    <View style={[estilos.fila, { gap: 10, marginRight: 18, marginBottom: 8 }]}>
      <Text style={est.nombreFila}>
        {texto}: {valor}
      </Text>
      {[
        { signo: 'remove', etiqueta: menos, nuevo: valor - 1, activo: valor > LADO_MIN },
        { signo: 'add', etiqueta: mas, nuevo: valor + 1, activo: valor < LADO_MAX },
      ].map((b) => (
        <Pressable
          key={b.signo}
          accessibilityRole="button"
          accessibilityLabel={b.etiqueta}
          accessibilityState={{ disabled: !b.activo }}
          disabled={!b.activo}
          onPress={() => onCambiar(b.nuevo)}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: colores.bordeCampo,
            backgroundColor: colores.superficie,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: b.activo ? 1 : 0.4,
          }}
        >
          <Ionicons name={b.signo} size={22} color={colores.verde} />
        </Pressable>
      ))}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    nombreFila: { fontSize: tam(15), color: colores.texto, minWidth: tam(120) },
  }),
);
