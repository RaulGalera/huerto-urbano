import { Pressable, Text, View } from 'react-native';
import { nombreMes } from '../../cultivos';
import { estilos } from '../../estilos';
import { MESES_CORTOS } from '../../graficas';
import { idioma, t } from '../../idioma';
import { marcado } from '../../web';
import { crearEstilos } from './estilos';

export const MESES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function mesesCortos() {
  return MESES_CORTOS[idioma()] || MESES_CORTOS.es;
}

export function BotonSembrar({ nombre, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('Sembrar') + ' ' + nombre}
      onPress={onPress}
      style={[estilos.botonSecundario, { minHeight: 44, paddingVertical: 6 }]}
    >
      <Text style={estilos.botonSecundarioTexto}>{t('Sembrar')}</Text>
    </Pressable>
  );
}

export function Cabecera({ mes, onMes }) {
  const est = crearEstilos();
  return (
    <View style={est.cabecera}>
      {MESES.map((m) => {
        const letra = <Text style={[est.letra, m === mes && est.letraActiva]}>{mesesCortos()[m - 1].charAt(0)}</Text>;
        if (!onMes)
          return (
            <View key={m} aria-hidden style={est.mes}>
              {letra}
            </View>
          );
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityLabel={t('Ver solo') + ' ' + t(nombreMes(m))}
            {...marcado(m === mes)}
            onPress={() => onMes(m === mes ? null : m)}
            style={[est.mes, est.mesBoton, m === mes && est.mesActivo]}
          >
            {letra}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Leyenda({ partes }) {
  const est = crearEstilos();
  return (
    <View style={est.leyenda}>
      {partes.map((p) => (
        <View key={p.texto} style={[estilos.fila, { gap: 6 }]}>
          <View style={[est.muestra, { backgroundColor: p.color }]} />
          <Text style={est.leyendaTexto}>{p.texto}</Text>
        </View>
      ))}
    </View>
  );
}
