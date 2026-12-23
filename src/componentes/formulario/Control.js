import { TextInput } from 'react-native';
import CampoFotos from '../CampoFotos';
import SelectorFecha from '../SelectorFecha';
import Desplegable from './Desplegable';
import { Chips } from './Opciones';
import { colores, esSencillo, estilos } from '../../estilos';

function aBotones(opciones) {
  return esSencillo() && opciones.length > 0 && opciones.length <= 4;
}

export default function Control({ campo, valores, malo, onCambio, onOcupado, refEntrada }) {
  const valor = valores[campo.clave];
  const opciones = typeof campo.opciones === 'function' ? campo.opciones(valores) : campo.opciones;
  const comun = { etiqueta: campo.etiqueta, valor, onCambio };

  if (campo.tipo === 'fecha') return <SelectorFecha {...comun} desde={campo.desde ? valores[campo.desde] : null} />;
  if (campo.tipo === 'fotos') return <CampoFotos {...comun} soloVer={campo.soloVer} onOcupado={onOcupado} />;
  if (campo.tipo === 'desplegable' && !aBotones(opciones)) return <Desplegable {...comun} opciones={opciones} />;
  if (campo.tipo === 'chips' || campo.tipo === 'desplegable') return <Chips {...comun} opciones={opciones} />;

  return (
    <TextInput
      ref={refEntrada}
      accessibilityLabel={campo.etiqueta}
      aria-invalid={malo ? true : undefined}
      style={[
        estilos.input,
        malo ? { borderColor: colores.rojo, borderWidth: 2 } : null,
        campo.tipo === 'largo' ? { height: 96, paddingTop: 12, textAlignVertical: 'top' } : null,
      ]}
      value={valor === undefined || valor === null ? '' : String(valor)}
      onChangeText={onCambio}
      keyboardType={campo.tipo === 'numero' ? 'decimal-pad' : 'default'}
      placeholder={campo.ejemplo || ''}
      placeholderTextColor={colores.gris}
      multiline={campo.tipo === 'largo'}
    />
  );
}
