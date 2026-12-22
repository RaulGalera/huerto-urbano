import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { confirmar } from '../../confirmar';
import { t } from '../../idioma';
import { crearEstilos } from './estilos';

export default function TarjetaPrueba({ onBorrada }) {
  const { pedirCuenta, borrarMiCuenta } = useCuenta();
  const e = crearEstilos();

  function borrar() {
    confirmar(t('Se borrará todo lo que has apuntado probando. No se puede deshacer. ¿Continuar?'), () => {
      onBorrada();
      borrarMiCuenta();
    });
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Estás probando sin cuenta')}
      </Text>
      <Text style={estilos.tarjetaTexto}>
        {t(
          'Lo que apuntas se guarda solo en este dispositivo. Si creas una cuenta, puedes llevártelo y no lo pierdes si cambias de móvil.',
        )}
      </Text>
      <Pressable accessibilityRole="button" style={[estilos.boton, { marginTop: 12 }]} onPress={pedirCuenta}>
        <Text style={estilos.botonTexto}>{t('Crear cuenta')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={[e.botonConIcono, e.botonPeligro]} onPress={borrar}>
        <Ionicons name="trash-outline" size={18} color={colores.rojo} />
        <Text style={[estilos.botonSecundarioTexto, e.textoPeligro]}>{t('Borrar lo que he apuntado')}</Text>
      </Pressable>
    </View>
  );
}
