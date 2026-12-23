import { Platform } from 'react-native';

export const EVITAR_TECLADO = Platform.OS === 'web' ? undefined : 'padding';
