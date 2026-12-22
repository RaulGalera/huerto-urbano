import { Alert, Platform } from 'react-native';
import { t } from './idioma';

export function confirmar(mensaje, accion, boton = 'Borrar') {
  if (Platform.OS === 'web') {
    if (window.confirm(mensaje)) accion();
    return;
  }
  Alert.alert(t('Confirmar'), mensaje, [
    { text: t('Cancelar'), style: 'cancel' },
    { text: t(boton), style: 'destructive', onPress: accion },
  ]);
}
