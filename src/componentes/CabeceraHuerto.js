import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, fuentes, tam, porTema } from '../estilos';
import { hoy, useDatos } from '../datos';
import { useCuenta } from '../cuenta';
import { crecimiento } from '../crecimiento';
import { tiemposPropios } from '../cultivos';
import { cieloDe, estacionDe, momentoDe } from '../paisaje';
import { fechaLarga } from '../util';
import { siembrasVivas } from '../vivas';
import { useEscritorio } from '../ancho';
import { t } from '../idioma';
import { useTiempo } from '../useTiempo';
import FotoPerfil from './FotoPerfil';
import Paisaje from './Paisaje';

export function plantasVivas(datos, dia) {
  const tiempos = tiemposPropios(datos);
  return siembrasVivas(datos, dia).map((s) => ({
    cultivo: s.cultivo,
    ...crecimiento(s, datos.cosechas, dia, tiempos),
  }));
}

export default function CabeceraHuerto({ onPerfil, children }) {
  const est = crearEstilos();
  const { datos, huerto } = useDatos();
  const { usuario, esAdmin } = useCuenta();
  const ciudad = datos.ajustes && datos.ajustes.ciudad;
  const tiempo = useTiempo(ciudad);
  const { ancho } = useEscritorio();
  const estrecha = ancho / tam(10) < 30;
  const dia = hoy();
  const estacion = estacionDe(dia, ciudad ? ciudad.latitud : undefined);
  const momento = momentoDe(new Date().getHours(), estacion);

  return (
    <View style={est.cabecera}>
      <Paisaje
        estacion={estacion}
        momento={momento}
        cielo={cieloDe(tiempo ? tiempo.codigo : null)}
        plantas={plantasVivas(datos, dia)}
        alto={ancho < 600 ? 136 : 168}
      />
      {tiempo ? (
        <View style={est.tiempo}>
          <Ionicons
            name={momento === 'noche' && tiempo.codigo <= 1 ? 'moon-outline' : tiempo.icono}
            size={18}
            color={colores.heroTexto}
          />
          <Text style={est.tiempoTexto}>
            {tiempo.nombre}: {tiempo.grados} °C, {t(tiempo.texto).toLowerCase()}
          </Text>
        </View>
      ) : null}
      <View style={est.contenido}>
        <View style={[estilos.fila, est.arriba]}>
          <View style={est.lleno}>
            <Text style={est.fecha}>{fechaLarga(dia)}</Text>
            <Text style={est.titulo} accessibilityRole="header" aria-level={1}>
              {huerto ? t('Huerto de') + ' ' + huerto.nombre : t('Mi huerto')}
            </Text>
            <Text style={est.saludo}>
              {usuario && usuario.nombre ? t('Hola,') + ' ' + usuario.nombre : t('Te damos la bienvenida')}
            </Text>
          </View>
          <Pressable
            onPress={onPerfil}
            hitSlop={10}
            style={[estilos.fila, est.perfil, estrecha && est.perfilEstrecho]}
            accessibilityRole="button"
            accessibilityLabel={esAdmin ? 'ADMIN, ' + t('Mi cuenta') : t('Mi cuenta')}
          >
            {esAdmin ? (
              <View style={est.etiquetaAdmin}>
                <Text style={est.etiquetaAdminTexto}>ADMIN</Text>
              </View>
            ) : null}
            <View style={est.marcoFoto}>
              <FotoPerfil tamano={40} color={colores.heroTexto} />
            </View>
          </Pressable>
        </View>
        {children}
      </View>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    cabecera: { backgroundColor: colores.heroFondo, borderRadius: 28, marginBottom: 16, overflow: 'hidden' },
    contenido: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
    arriba: { gap: 12, justifyContent: 'space-between', alignItems: 'flex-start' },
    lleno: { flex: 1 },
    perfil: { gap: 6 },
    perfilEstrecho: { flexDirection: 'column-reverse' },
    tiempo: {
      position: 'absolute',
      top: 12,
      left: 12,
      maxWidth: '75%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colores.heroFondo,
      borderRadius: 18,
      paddingHorizontal: 12,
      paddingVertical: 5,
    },
    tiempoTexto: { flexShrink: 1, fontSize: tam(12), fontWeight: '700', color: colores.heroTexto },
    fecha: { fontSize: tam(13), fontWeight: '600', color: colores.heroSuave },
    titulo: { fontSize: tam(30), fontFamily: fuentes.titulo, color: colores.heroTexto, marginTop: 4 },
    saludo: { fontSize: tam(16), color: colores.heroSuave, marginTop: 2 },
    etiquetaAdmin: { backgroundColor: colores.miel, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
    etiquetaAdminTexto: { color: '#1c2b22', fontSize: tam(11), fontWeight: '800' },
    marcoFoto: { borderRadius: 24, borderWidth: 2, borderColor: colores.heroSuave, padding: 1 },
  }),
);
