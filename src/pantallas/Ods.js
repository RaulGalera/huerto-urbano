import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Pagina from '../componentes/Pagina';
import { colores, estilos, tam } from '../estilos';
import { useDatos } from '../datos';
import { impacto, ODS } from '../ods';
import { t } from '../idioma';
import { numero } from '../util';

function Dato({ icono, valor, texto }) {
  const est = crearEstilos();
  return (
    <View style={[estilos.tarjeta, estilos.fila, { gap: 14, marginBottom: 0 }]}>
      <View style={est.icono}>
        <Ionicons name={icono} size={22} color={colores.verde} />
      </View>
      <Text style={est.datoTexto}>
        <Text style={est.datoCifra}>{valor}</Text> {texto}
      </Text>
    </View>
  );
}

export default function Ods({ onCerrar }) {
  const est = crearEstilos();
  const { datos } = useDatos();
  const i = impacto(datos);
  return (
    <Pagina titulo={t('Huerto Urbano y los ODS')} onCerrar={onCerrar}>
      <Text style={[estilos.tarjetaTexto, { fontSize: tam(15), marginTop: 0, marginBottom: 16 }]}>
        {t(
          'Los Objetivos de Desarrollo Sostenible de la ONU (Agenda 2030) son 17 metas para un mundo más justo y sostenible. Esta app ayuda a cumplir estos:',
        )}
      </Text>
      <Text style={estilos.seccion} accessibilityRole="header">
        {t('Lo que aporta tu huerto')}
      </Text>
      <View style={est.lista}>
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
            <Text style={est.numero}>{o.numero}</Text>
          </View>
          <View style={est.lleno}>
            <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
              {t('ODS')} {o.numero}: {t(o.titulo)}
            </Text>
            <Text style={est.meta}>{t(o.meta)}</Text>
            <Text style={est.texto}>{t(o.texto)}</Text>
          </View>
        </View>
      ))}
    </Pagina>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    icono: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colores.verdeClaro,
      alignItems: 'center',
      justifyContent: 'center',
    },
    datoTexto: { flex: 1, fontSize: tam(15), color: colores.texto },
    datoCifra: { fontSize: tam(20), fontWeight: '800', color: colores.verde },
    lista: { gap: 10, marginBottom: 18 },
    numero: { color: '#ffffff', fontSize: 22, fontWeight: '800' },
    lleno: { flex: 1 },
    meta: { fontSize: tam(12), fontWeight: '700', color: colores.gris, marginTop: 2 },
    texto: { fontSize: tam(14), color: colores.texto, lineHeight: tam(20), marginTop: 6 },
  });
}
