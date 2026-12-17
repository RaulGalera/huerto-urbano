import { Text } from 'react-native';
import { crearEstilos } from './estilos';

export default function Aviso({ aviso }) {
  if (!aviso) return null;
  const e = crearEstilos();
  return (
    <Text role="status" aria-live="polite" style={[e.aviso, { color: aviso.color }]}>
      {aviso.texto}
    </Text>
  );
}
