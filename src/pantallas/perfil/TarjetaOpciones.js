import { Text, View } from 'react-native';
import { estilos } from '../../estilos';
import Chips from '../../componentes/Chips';
import { crearEstilos } from './estilos';

export default function TarjetaOpciones({ titulo, texto, opciones, valor, onCambiar, children }) {
  const e = crearEstilos();
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {titulo}
      </Text>
      {texto ? <Text style={estilos.tarjetaTexto}>{texto}</Text> : null}
      {opciones ? (
        <View style={e.opciones}>
          <Chips opciones={opciones} valor={valor} onCambiar={onCambiar} abajo={0} />
          {children}
        </View>
      ) : null}
    </View>
  );
}
