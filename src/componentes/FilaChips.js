import { View } from 'react-native';

export default function FilaChips({ style, contentContainerStyle, children }) {
  return <View style={[style, contentContainerStyle, { flexDirection: 'row', flexWrap: 'wrap' }]}>{children}</View>;
}
