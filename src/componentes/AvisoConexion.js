import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { useCuenta } from '../cuenta';
import { useDatos } from '../datos';
import { colores, tam } from '../estilos';
import { t } from '../idioma';

function porSubir(n) {
  if (!n) return '';
  return ' ' + (n === 1 ? t('1 cambio por subir.') : n + ' ' + t('cambios por subir.'));
}

function elegir({ conexion, sinSitio, ilegible }) {
  if (ilegible)
    return {
      icono: 'alert-circle-outline',
      grave: true,
      texto: t(
        'No se han podido leer tus datos. Siguen guardados: cierra la app, ábrela otra vez y no apuntes nada ahora.',
      ),
    };
  if (sinSitio)
    return {
      icono: 'alert-circle-outline',
      grave: true,
      texto: t('No queda sitio en este dispositivo y lo último no se ha podido guardar. Quita alguna foto.'),
    };
  if (!conexion || conexion.estado === 'bien') return null;
  if (conexion.estado === 'caducada')
    return {
      icono: 'log-in-outline',
      entrar: true,
      texto: t('Tu sesión ha caducado. Lo que apuntes se guarda aquí y se sube al volver a entrar.'),
    };
  return {
    icono: 'cloud-offline-outline',
    texto: t('Sin conexión. Puedes seguir apuntando, se sube solo cuando vuelva.'),
  };
}

export default function AvisoConexion() {
  const datos = useDatos();
  const { salir } = useCuenta();
  const aviso = elegir(datos);
  if (!aviso) return null;
  const e = crearEstilos(aviso.grave);
  return (
    <View style={e.caja}>
      <Ionicons name={aviso.icono} size={22} color={aviso.grave ? colores.rojo : colores.gris} />
      <Text role={aviso.grave ? 'alert' : 'status'} style={e.texto}>
        {aviso.texto + (aviso.grave ? '' : porSubir(datos.conexion.faltan))}
      </Text>
      {aviso.entrar ? (
        <Pressable accessibilityRole="button" onPress={salir} style={e.boton}>
          <Text style={e.botonTexto}>{t('Volver a entrar')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function crearEstilos(grave) {
  return StyleSheet.create({
    caja: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 10,
      backgroundColor: grave ? colores.rojoClaro : colores.superficie,
      borderWidth: 1,
      borderColor: grave ? colores.rojo : colores.borde,
      borderRadius: 14,
      padding: 12,
      marginTop: 12,
      marginHorizontal: 16,
    },
    texto: { flex: 1, minWidth: 180, color: colores.texto, fontSize: tam(14), lineHeight: tam(20) },
    boton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colores.verde,
    },
    botonTexto: { color: colores.verde, fontWeight: '700', fontSize: tam(15) },
  });
}
