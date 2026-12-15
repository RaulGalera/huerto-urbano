import { Ionicons } from './Icono';
import Foto from './Foto';
import { colores } from '../estilos';
import { useCuenta } from '../cuenta';

export default function FotoPerfil({ tamano = 40, etiqueta, icono = 'person-circle-outline', color }) {
  const { usuario } = useCuenta();
  if (!usuario || !usuario.foto) return <Ionicons name={icono} size={tamano} color={color || colores.verde} />;
  return (
    <Foto
      id={usuario.foto}
      etiqueta={etiqueta}
      icono="person-outline"
      style={{ width: tamano, height: tamano, borderRadius: tamano / 2 }}
    />
  );
}
