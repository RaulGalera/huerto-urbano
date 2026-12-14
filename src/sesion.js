import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export function crearAlmacenSesion(
  clave,
  { web = Platform.OS === 'web', seguro = SecureStore, normal = AsyncStorage } = {},
) {
  const claveSegura = clave.replace(/[^A-Za-z0-9._-]/g, '_');
  if (web) {
    return {
      leer: () => normal.getItem(clave),
      guardar: (texto) => (texto === null ? normal.removeItem(clave) : normal.setItem(clave, texto)),
    };
  }
  return {
    async leer() {
      const texto = await seguro.getItemAsync(claveSegura);
      if (texto !== null) return texto;
      const antiguo = await normal.getItem(clave);
      if (antiguo === null) return null;
      await seguro.setItemAsync(claveSegura, antiguo);
      await normal.removeItem(clave);
      return antiguo;
    },
    async guardar(texto) {
      if (texto === null) {
        await seguro.deleteItemAsync(claveSegura);
        await normal.removeItem(clave);
      } else await seguro.setItemAsync(claveSegura, texto);
    },
  };
}
