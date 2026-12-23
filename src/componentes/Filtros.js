import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estiloChip, estilos, tam } from '../estilos';
import { t } from '../idioma';
import { useEscritorio } from '../ancho';
import FilaChips from './FilaChips';
import { conEspacio } from '../web';

export function valoresFiltros(filtros, elegidos) {
  const valores = {};
  filtros.forEach((f) => {
    const v = elegidos[f.clave] !== undefined ? elegidos[f.clave] : f.defecto;
    valores[f.clave] = f.opciones.some((o) => o.id === v) ? v : 'todas';
  });
  return valores;
}

export function aplicarFiltros(items, filtros, valores) {
  return items.filter((x) => filtros.every((f) => valores[f.clave] === 'todas' || f.aplica(x, valores[f.clave])));
}

export function Pastillas({ filtros, valores, onQuitar }) {
  const est = crearEstilos();
  const activos = filtros.filter((f) => valores[f.clave] !== 'todas');
  if (!activos.length) return null;
  return (
    <FilaChips style={est.filtros} contentContainerStyle={{ gap: 6 }}>
      {activos.map((f) => {
        const o = f.opciones.find((x) => x.id === valores[f.clave]);
        return (
          <Pressable
            key={f.clave}
            onPress={() => onQuitar(f.clave)}
            accessibilityRole="button"
            accessibilityLabel={t('Quitar filtro') + ' ' + o.texto}
            style={[
              estilos.fila,
              {
                gap: 4,
                minHeight: 44,
                paddingVertical: 3,
                paddingLeft: 14,
                paddingRight: 10,
                borderRadius: 22,
                backgroundColor: colores.verdeClaro,
              },
            ]}
          >
            <Text style={est.enlace}>{o.texto}</Text>
            <Ionicons name="close" size={18} color={colores.verde} />
          </Pressable>
        );
      })}
    </FilaChips>
  );
}

export function BotonFiltros({ cuantos, onPress }) {
  const est = crearEstilos();
  const activo = cuantos > 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={activo ? t('Filtros') + ' ' + cuantos : t('Filtros')}
      style={{
        width: 44,
        height: 44,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: activo ? colores.verde : colores.borde,
        backgroundColor: activo ? colores.verdeClaro : colores.superficie,
      }}
    >
      <Ionicons name="options-outline" size={20} color={activo ? colores.verde : colores.texto} />
      {activo ? (
        <View style={est.contador}>
          <Text style={est.contadorTexto}>{cuantos}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function PanelFiltros({ filtros, valores, total, onCambiar, onLimpiar, onCerrar }) {
  const { escritorio } = useEscritorio();
  const est = crearEstilos(escritorio);
  return (
    <Modal
      aria-label={t('Filtros')}
      visible
      transparent
      animationType={escritorio ? 'fade' : 'slide'}
      onRequestClose={onCerrar}
    >
      <View style={est.marco}>
        <Pressable accessible={false} focusable={false} aria-hidden style={est.fondo} onPress={onCerrar} />
        <View testID="hoja-filtros" style={est.hoja}>
          {escritorio ? null : <View style={est.asa} />}
          <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 4 }]}>
            <Text style={est.titulo} accessibilityRole="header">
              {t('Filtros')}
            </Text>
            <Pressable
              onPress={onLimpiar}
              accessibilityRole="button"
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text style={est.enlaceGrande}>{t('Limpiar')}</Text>
            </Pressable>
          </View>
          <ScrollView style={est.sinCrecer}>
            {filtros.map((f) => (
              <View key={f.clave}>
                <Text style={[estilos.etiqueta, { marginTop: 16, marginBottom: 8 }]}>{f.titulo}</Text>
                <View role="radiogroup" aria-label={f.titulo} style={est.chips}>
                  {[{ id: 'todas', texto: t('Todas') }, ...f.opciones].map((o) => {
                    const e = estiloChip(valores[f.clave] === o.id);
                    return (
                      <Pressable
                        key={o.id}
                        style={e.caja}
                        onPress={() => onCambiar(f.clave, o.id)}
                        {...conEspacio(() => onCambiar(f.clave, o.id))}
                        accessibilityRole="radio"
                        aria-checked={valores[f.clave] === o.id}
                      >
                        <Text style={e.texto}>{o.texto}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
          <Pressable accessibilityRole="button" style={[estilos.boton, { marginTop: 22 }]} onPress={onCerrar}>
            <Text style={estilos.botonTexto}>
              {t('Ver')} {total} {t(total === 1 ? 'resultado' : 'resultados')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function crearEstilos(escritorio) {
  return StyleSheet.create({
    filtros: { flexGrow: 0, marginBottom: 10 },
    enlace: { fontSize: tam(13), color: colores.verde, fontWeight: '600' },
    contador: {
      position: 'absolute',
      top: -5,
      right: -5,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colores.verde,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    contadorTexto: { color: colores.blanco, fontSize: tam(11), fontWeight: '700' },
    marco: { flex: 1, justifyContent: escritorio ? 'center' : 'flex-end', padding: escritorio ? 28 : 0 },
    fondo: { ...StyleSheet.absoluteFill, backgroundColor: colores.sombra },
    hoja: {
      backgroundColor: colores.superficie,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      borderBottomLeftRadius: escritorio ? 18 : 0,
      borderBottomRightRadius: escritorio ? 18 : 0,
      paddingHorizontal: escritorio ? 28 : 20,
      paddingTop: escritorio ? 20 : 10,
      paddingBottom: 24,
      maxHeight: '80%',
      width: '100%',
      maxWidth: escritorio ? 560 : 900,
      alignSelf: 'center',
    },
    asa: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colores.borde,
      alignSelf: 'center',
      marginBottom: 14,
    },
    titulo: { fontSize: tam(18), fontWeight: '700', color: colores.texto },
    enlaceGrande: { color: colores.verde, fontWeight: '600', fontSize: tam(14) },
    sinCrecer: { flexGrow: 0 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  });
}
