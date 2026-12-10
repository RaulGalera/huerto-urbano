import { ScrollView, View } from 'react-native';
import { useEscritorio } from '../ancho';

export default function FilaChips({ style, contentContainerStyle, children }) {
  const { escritorio } = useEscritorio();
  if (escritorio) {
    return <View style={[style, contentContainerStyle, { flexDirection: 'row', flexWrap: 'wrap' }]}>{children}</View>;
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={contentContainerStyle}
    >
      {children}
    </ScrollView>
  );
}
