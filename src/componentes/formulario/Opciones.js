import { Pressable, Text, View } from 'react-native';
import IconoCultivo from '../IconoCultivo';
import { Ionicons } from '../Icono';
import { estiloChip, estilos, tam } from '../../estilos';
import { t } from '../../idioma';
import { marcado } from '../../web';

export function Sugerencias({ lista, valor, onElegir }) {
  if (lista.opciones.every((o) => o.texto === valor)) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 6 }]}>{lista.titulo}</Text>
      <View role="group" aria-label={lista.titulo} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {lista.opciones.map((o) => {
          const e = estiloChip(o.texto === valor);
          return (
            <Pressable
              key={o.clave}
              accessibilityRole="button"
              {...marcado(o.texto === valor)}
              style={[e.caja, estilos.fila, { gap: 6, minHeight: 44 }, lista.sinIcono ? null : { paddingLeft: 8 }]}
              onPress={() => onElegir(o.texto)}
            >
              {lista.sinIcono ? null : <IconoCultivo cultivo={o.clave} tamano={30} fondo={false} />}
              <Text style={e.texto}>{o.texto}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Recomendadas({ titulo, opciones, valor, onElegir }) {
  if (!opciones.length) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 6 }]}>{titulo}</Text>
      <View role="group" aria-label={titulo} style={{ gap: 8 }}>
        {opciones.map((o) => {
          const e = estiloChip(o.valor === valor);
          return (
            <Pressable
              key={o.valor}
              accessibilityRole="button"
              {...marcado(o.valor === valor)}
              style={[e.caja, estilos.fila, { gap: 10, minHeight: 48, borderRadius: 12 }]}
              onPress={() => onElegir(o.valor)}
            >
              <Ionicons name={o.mal ? 'warning-outline' : 'checkmark-circle-outline'} size={20} color={e.texto.color} />
              <View style={{ flex: 1 }}>
                <Text style={e.texto}>{o.texto}</Text>
                <Text style={[e.texto, { fontWeight: '400', fontSize: tam(13) }]}>{o.motivo}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Rapidos({ opciones, unidad, valor, onElegir }) {
  return (
    <View
      role="group"
      aria-label={t('Cantidades rápidas')}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}
    >
      {opciones.map((n) => {
        const e = estiloChip(String(valor) === String(n));
        return (
          <Pressable
            key={n}
            accessibilityRole="button"
            {...marcado(String(valor) === String(n))}
            style={[e.caja, { minHeight: 44, minWidth: 52, alignItems: 'center' }]}
            onPress={() => onElegir(String(n))}
          >
            <Text style={e.texto}>{unidad ? n + ' ' + unidad : n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips({ opciones, valor, onCambio, etiqueta }) {
  return (
    <View role="group" aria-label={etiqueta} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {opciones.map((o) => {
        const e = estiloChip(o.valor === valor);
        return (
          <Pressable
            accessibilityRole="button"
            {...marcado(o.valor === valor)}
            key={o.valor}
            style={e.caja}
            onPress={() => onCambio(o.valor)}
          >
            <Text style={e.texto}>{o.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
