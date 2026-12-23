import IoniconsBase from '@expo/vector-icons/Ionicons';

const oculto = { 'aria-hidden': true, accessible: false, importantForAccessibility: 'no-hide-descendants' };

export function Ionicons(props) {
  return <IoniconsBase {...oculto} {...props} />;
}
