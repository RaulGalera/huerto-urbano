import { useContext } from 'react';
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Ionicons } from './Icono';
import Paisaje from './Paisaje';
import { colores, fuentes, sombra, tam, porTema } from '../estilos';
import { useEscritorio } from '../ancho';
import { fechaLocal } from '../util';
import { estacionDe, momentoDe } from '../paisaje';
import { t } from '../idioma';
import { EVITAR_TECLADO } from '../teclado';

const LOGO = require('../../assets/logo.webp');

const PLANTAS = [
  { cultivo: 'tomate', fase: 'lista' },
  { cultivo: 'lechuga', fase: 'planta' },
  { cultivo: 'pimiento', fase: 'lista' },
  { cultivo: 'zanahoria', fase: 'casi' },
  { cultivo: 'fresa', fase: 'lista' },
];

const VENTAJAS = [
  { icono: 'water', texto: 'Te avisa de qué parcela necesita agua' },
  { icono: 'leaf', texto: 'Te dice qué sembrar cada mes y cuándo cosechar' },
  { icono: 'shield-checkmark', texto: 'Sin anuncios y sin pedirte el correo' },
];

function Marca({ grande, estrecha }) {
  const est = crearEstilos();
  return (
    <View style={est.marca}>
      <Image
        source={LOGO}
        style={grande ? est.logoGrande : est.logo}
        resizeMode="contain"
        accessible={false}
        aria-hidden
        alt=""
      />
      <View style={est.encoger}>
        <Text style={[est.nombre, grande && { fontSize: tam(38) }, estrecha && { fontSize: tam(24) }]}>
          Huerto Urbano
        </Text>
        <Text style={est.lema}>{t('Tu huerto, siempre al día')}</Text>
      </View>
    </View>
  );
}

export default function MarcoEntrada({ children, bajo, esquina, refScroll }) {
  const est = crearEstilos();
  const { width, height } = useWindowDimensions();
  const { top: arriba } = useContext(SafeAreaInsetsContext) || { top: 0 };
  const { escritorio } = useEscritorio();
  const estacion = estacionDe(fechaLocal());
  const paisaje = (alto) => (
    <Paisaje estacion={estacion} momento={momentoDe(new Date().getHours(), estacion)} plantas={PLANTAS} alto={alto} />
  );

  if (escritorio) {
    return (
      <View style={est.dosLados}>
        <View style={est.lado}>
          {paisaje(Math.max(220, Math.round(height * 0.46)))}
          <View style={est.ladoTexto}>
            <Marca grande />
            <View style={est.ventajas}>
              {VENTAJAS.map((v) => (
                <View key={v.icono} style={est.ventaja}>
                  <View style={est.ventajaIcono}>
                    <Ionicons name={v.icono} size={20} color={colores.heroTexto} />
                  </View>
                  <Text style={est.ventajaTexto}>{t(v.texto)}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
        <ScrollView ref={refScroll} style={est.lleno} contentContainerStyle={est.ladoFormulario}>
          <View style={est.columna}>
            {esquina ? <View style={est.esquinaLado}>{esquina}</View> : null}
            {children}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={est.lleno} behavior={EVITAR_TECLADO} keyboardVerticalOffset={arriba}>
      <ScrollView
        ref={refScroll}
        style={est.lleno}
        contentContainerStyle={est.movil}
        keyboardShouldPersistTaps="handled"
      >
        <View style={est.cabecera}>
          {paisaje(bajo || height < 960 ? 104 : 150)}
          {esquina ? <View style={est.esquina}>{esquina}</View> : null}
          <View style={est.cabeceraTexto}>
            <Marca estrecha={width < 400} />
          </View>
        </View>
        <View style={est.hoja}>
          <View style={est.columna}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    encoger: { flexShrink: 1 },
    dosLados: { flex: 1, flexDirection: 'row' },
    lado: { width: '46%', backgroundColor: colores.heroFondo },
    ladoTexto: { flex: 1, paddingHorizontal: 48, paddingVertical: 28, justifyContent: 'center' },
    ladoFormulario: { flexGrow: 1, justifyContent: 'center', padding: 40 },
    marca: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    logo: { width: 64, height: 64 },
    logoGrande: { width: 88, height: 88 },
    nombre: { fontSize: tam(28), fontFamily: fuentes.titulo, color: colores.heroTexto, letterSpacing: -0.3 },
    lema: { fontSize: tam(15), color: colores.heroSuave, marginTop: 2 },
    ventajas: { marginTop: 32, gap: 16 },
    ventaja: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    ventajaIcono: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    ventajaTexto: { flex: 1, fontSize: tam(16), lineHeight: tam(22), color: colores.heroTexto },
    esquina: { position: 'absolute', top: 10, right: 16 },
    esquinaLado: { alignSelf: 'flex-end', marginBottom: 10 },
    movil: { flexGrow: 1 },
    cabecera: { backgroundColor: colores.heroFondo, paddingBottom: 48 },
    cabeceraTexto: { paddingHorizontal: 24, paddingTop: 14, width: '100%', maxWidth: 528, alignSelf: 'center' },
    hoja: {
      flexGrow: 1,
      marginTop: -28,
      paddingHorizontal: 24,
      paddingTop: 22,
      paddingBottom: 32,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      backgroundColor: colores.fondo,
      ...sombra(2),
    },
    columna: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  }),
);
