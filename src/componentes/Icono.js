import IoniconsBase from '@expo/vector-icons/Ionicons';
import MaterialBase from '@expo/vector-icons/MaterialCommunityIcons';

const oculto = { 'aria-hidden': true, accessible: false, importantForAccessibility: 'no-hide-descendants' };

export function Ionicons(props) {
  return <IoniconsBase {...oculto} {...props} />;
}

export function MaterialCommunityIcons(props) {
  return <MaterialBase {...oculto} {...props} />;
}
