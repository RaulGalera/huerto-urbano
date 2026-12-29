import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, tam, porTema } from '../estilos';
import { t } from '../idioma';
import { reglasContrasena } from '../registro';

export default function ReglasContrasena({ texto, usuario }) {
  const est = crearEstilos();
  return (
    <View style={est.lista}>
      {reglasContrasena(texto, usuario).map((r) => {
        const color = r.cumple ? colores.verde : colores.gris;
        return (
          <View
            key={r.id}
            style={est.regla}
            accessible
            aria-label={t(r.texto) + ': ' + t(r.cumple ? 'cumplido' : 'pendiente')}
            role="img"
          >
            <Ionicons name={r.cumple ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={color} />
            <Text style={[est.texto, { color }]}>{t(r.texto)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lista: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 8 },
    regla: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    texto: { fontSize: tam(13), fontWeight: '600' },
  }),
);
