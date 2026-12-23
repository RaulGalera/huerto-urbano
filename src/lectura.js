import AsyncStorage from '@react-native-async-storage/async-storage';

export const DANADO = '_danado';
const INTENTOS = 3;
const ESPERA = 150;

export async function leerTexto(clave, espera = ESPERA) {
  for (let intento = 1; ; intento++) {
    try {
      return await AsyncStorage.getItem(clave);
    } catch (e) {
      if (intento === INTENTOS) throw e;
      await new Promise((listo) => setTimeout(listo, espera * intento));
    }
  }
}

export async function leerJson(clave, porDefecto = null) {
  const texto = await leerTexto(clave);
  if (!texto) return porDefecto;
  try {
    return JSON.parse(texto) ?? porDefecto;
  } catch {
    console.warn('Los datos guardados en ' + clave + ' estaban dañados');
    await AsyncStorage.setItem(clave + DANADO, texto).catch(() => {});
    return porDefecto;
  }
}
