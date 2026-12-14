import { Ionicons as IoniconsBase, MaterialCommunityIcons as MaterialBase } from '@expo/vector-icons';

const oculto = { 'aria-hidden': true, accessible: false, importantForAccessibility: 'no-hide-descendants' };

export function Ionicons(props) {
  return <IoniconsBase {...oculto} {...props} />;
}

export function MaterialCommunityIcons(props) {
  return <MaterialBase {...oculto} {...props} />;
}
