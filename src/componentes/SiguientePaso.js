import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam } from '../estilos';
import { ICONOS } from '../modo';
import { t } from '../idioma';

function PasoPendiente({ icono, titulo, texto, boton, onPress }) {
  return (
    <View style={[estilos.tarjeta, { borderColor: colores.verde, borderStyle: 'dashed' }]}>
      <View style={[estilos.fila, { gap: 12 }]}>
        <Ionicons name={icono} size={28} color={colores.verde} />
        <View style={{ flex: 1 }}>
          <Text style={estilos.tarjetaTitulo}>{titulo}</Text>
          <Text style={[estilos.tarjetaTexto, { fontSize: tam(14) }]}>{texto}</Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" onPress={onPress} style={[estilos.boton, { marginTop: 14 }]}>
        <Text style={estilos.botonTexto}>{boton}</Text>
      </Pressable>
    </View>
  );
}

export default function SiguientePaso({ datos, onIr }) {
  if (datos.parcelas.length === 0)
    return (
      <PasoPendiente
        icono={ICONOS.parcelas + '-outline'}
        titulo={t('Primer paso: tu parcela')}
        texto={t('Dinos dónde cultivas: un bancal, unas macetas o una mesa de cultivo.')}
        boton={t('Crear mi parcela')}
        onPress={() => onIr('parcelas')}
      />
    );
  if (datos.siembras.length === 0)
    return (
      <PasoPendiente
        icono={ICONOS.siembras + '-outline'}
        titulo={t('Segundo paso: qué has plantado')}
        texto={t('Apunta tu primera planta y te diremos cuándo se puede cosechar.')}
        boton={t('Apuntar una siembra')}
        onPress={() => onIr('siembras')}
      />
    );
  return null;
}
