import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useDatos } from '../datos';
import { impacto, ODS } from '../ods';
import { t } from '../idioma';
import { numero } from '../util';

function Dato({ icono, valor, texto }) {
  return (
    <View style={[estilos.tarjeta, estilos.fila, { gap: 14, marginBottom: 0 }]}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: colores.verdeClaro,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icono} size={22} color={colores.verde} />
      </View>
      <Text style={{ flex: 1, fontSize: tam(15), color: colores.texto }}>
        <Text style={{ fontSize: tam(20), fontWeight: '800', color: colores.verde }}>{valor}</Text> {texto}
      </Text>
    </View>
  );
}

export default function Ods({ onCerrar }) {
  const { datos } = useDatos();
  const i = impacto(datos);
  return (
    <Modal aria-label={t('Huerto Urbano y los ODS')} visible animationType="none" onRequestClose={onCerrar}>
      <ScrollView
        style={{ flex: 1, backgroundColor: colores.fondo }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: 900,
          alignSelf: 'center',
          padding: 16,
          paddingTop: 48,
          paddingBottom: 40,
        }}
      >
        <Pressable
          onPress={onCerrar}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('Volver')}
          style={[estilos.fila, { marginBottom: 8, alignSelf: 'flex-start' }]}
        >
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={{ color: colores.verde, fontSize: tam(14) }}>{t('Volver')}</Text>
        </Pressable>
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Huerto Urbano y los ODS')}
        </Text>
        <Text style={[estilos.tarjetaTexto, { fontSize: tam(15), marginTop: 0, marginBottom: 16 }]}>
          {t(
            'Los Objetivos de Desarrollo Sostenible de la ONU (Agenda 2030) son 17 metas para un mundo más justo y sostenible. Esta app ayuda a cumplir estos:',
          )}
        </Text>
        <Text style={estilos.seccion} accessibilityRole="header">
          {t('Lo que aporta tu huerto')}
        </Text>
        <View style={{ gap: 10, marginBottom: 18 }}>
          <Dato icono="basket-outline" valor={numero(i.propios) + ' kg'} texto={t('de comida de kilómetro cero')} />
          <Dato icono="leaf-outline" valor={numero(i.metros, 0) + ' m2'} texto={t('de zona verde cultivada')} />
          <Dato
            icono="water-outline"
            valor={i.litrosPorKilo === null ? '-' : numero(i.litrosPorKilo) + ' L'}
            texto={t('de agua por kilo cosechado')}
          />
        </View>
        {ODS.map((o) => (
          <View key={o.numero} style={[estilos.tarjeta, estilos.fila, { gap: 14, alignItems: 'flex-start' }]}>
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                backgroundColor: o.color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#ffffff', fontSize: 22, fontWeight: '800' }}>{o.numero}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
                {t('ODS')} {o.numero}: {t(o.titulo)}
              </Text>
              <Text style={{ fontSize: tam(12), fontWeight: '700', color: colores.gris, marginTop: 2 }}>
                {t(o.meta)}
              </Text>
              <Text style={{ fontSize: tam(14), color: colores.texto, lineHeight: 20, marginTop: 6 }}>
                {t(o.texto)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </Modal>
  );
}
