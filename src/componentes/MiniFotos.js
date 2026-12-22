import { Text, View } from 'react-native';
import Foto from './Foto';
import { estilos } from '../estilos';
import { t } from '../idioma';

const VISIBLES = 3;

export default function MiniFotos({ fotos }) {
  if (!fotos || !fotos.length) return null;
  return (
    <View style={[estilos.fila, { gap: 8, marginTop: 10, flexWrap: 'wrap' }]}>
      {fotos.slice(0, VISIBLES).map((id) => (
        <Foto key={id} id={id} style={{ width: 64, height: 48, borderRadius: 8 }} />
      ))}
      <Text style={[estilos.tarjetaTexto, { marginTop: 0 }]}>
        {fotos.length} {t(fotos.length === 1 ? 'foto' : 'fotos')}
      </Text>
    </View>
  );
}
