import createIconSet from '@expo/vector-icons/createIconSet';
import iconos from '../../assets/fuentes/iconos.json';

const IoniconsBase = createIconSet(iconos, 'ionicons', require('../../assets/fuentes/iconos.ttf'));

const oculto = { 'aria-hidden': true, accessible: false, importantForAccessibility: 'no-hide-descendants' };

export function Ionicons(props) {
  return <IoniconsBase {...oculto} {...props} />;
}
