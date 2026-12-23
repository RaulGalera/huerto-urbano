import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Dibujo from './Dibujo';
import Paisaje from './Paisaje';
import { colores, estilos, tam } from '../estilos';
import { t } from '../idioma';

export const PASOS = [
  {
    dibujo: 'parcelas',
    titulo: 'Crea tu parcela',
    texto: 'Un bancal, una mesa o unas macetas. El inicio te guía paso a paso.',
  },
  {
    dibujo: 'siembras',
    titulo: 'Apunta lo que haces',
    texto: 'Guarda siembras, riegos y cosechas. Pulsa una tarjeta para editarla o borrarla.',
  },
  {
    dibujo: 'inicio',
    titulo: 'Mira el inicio',
    texto: 'Ahí ves si toca regar y tus días seguidos. Las gráficas y el dinero están en Más.',
  },
];

export default function Bienvenida({ onFin }) {
  const [paso, setPaso] = useState(0);
  const actual = PASOS[paso];
  const ultimo = paso === PASOS.length - 1;

  return (
    <Modal aria-label={t(actual.titulo)} visible transparent animationType="fade" onRequestClose={onFin}>
      <View style={{ flex: 1, backgroundColor: colores.sombra, justifyContent: 'center', padding: 24 }}>
        <View
          style={[
            estilos.tarjeta,
            { width: '100%', maxWidth: 420, alignSelf: 'center', alignItems: 'center', padding: 24, marginBottom: 0 },
          ]}
        >
          <View style={{ height: 168, alignSelf: 'stretch', justifyContent: 'center', marginBottom: 18 }}>
            {actual.dibujo === 'inicio' ? (
              <View style={{ borderRadius: 20, overflow: 'hidden' }}>
                <Paisaje
                  estacion="verano"
                  momento="dia"
                  plantas={[
                    { cultivo: 'Tomate', fase: 'lista' },
                    { cultivo: 'Zanahoria', fase: 'planta' },
                    { cultivo: 'Lechuga', fase: 'lista' },
                    { cultivo: 'Fresa', fase: 'brote' },
                  ]}
                />
              </View>
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Dibujo tipo={actual.dibujo} ancho={220} />
              </View>
            )}
          </View>
          <Text style={[estilos.tarjetaTitulo, { fontSize: tam(20), textAlign: 'center' }]} accessibilityRole="header">
            {t(actual.titulo)}
          </Text>
          <Text
            style={[
              estilos.tarjetaTexto,
              { textAlign: 'center', fontSize: tam(14), lineHeight: tam(20), marginTop: 8 },
            ]}
          >
            {t(actual.texto)}
          </Text>
          <View style={[estilos.fila, { gap: 6, marginTop: 18 }]}>
            {PASOS.map((x, i) => (
              <View
                key={x.titulo}
                style={{
                  width: i === paso ? 18 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i === paso ? colores.verde : colores.borde,
                }}
              />
            ))}
          </View>
          <View style={[estilos.fila, { gap: 10, marginTop: 20, alignSelf: 'stretch' }]}>
            {!ultimo ? (
              <Pressable style={[estilos.botonSecundario, { flex: 1 }]} onPress={onFin} accessibilityRole="button">
                <Text style={estilos.botonSecundarioTexto}>{t('Saltar')}</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[estilos.boton, { flex: 1 }]}
              onPress={() => (ultimo ? onFin() : setPaso(paso + 1))}
              accessibilityRole="button"
            >
              <Text style={estilos.botonTexto}>{t(ultimo ? 'Empezar' : 'Siguiente')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
