import AsyncStorage from '@react-native-async-storage/async-storage';
import { borrarFotoLocal } from './fotos';

const PREFIJOS = ['huerto_datos_', 'huerto_pendientes_', 'huerto_rechazados_', 'huerto_sin_subir_'];

function fotosDe(texto) {
  try {
    const { parcelas } = JSON.parse(texto);
    return (parcelas || []).flatMap((p) => p.fotos || []);
  } catch {
    return [];
  }
}

async function borrarClaves(claves) {
  for (const clave of claves.filter((c) => c.startsWith(PREFIJOS[0]))) {
    const texto = await AsyncStorage.getItem(clave);
    for (const id of texto ? fotosDe(texto) : []) await borrarFotoLocal(id);
  }
  for (const clave of claves) await AsyncStorage.removeItem(clave);
}

export async function borrarDatosLocales(usuarioId, foto) {
  const propias = PREFIJOS.map((p) => p + usuarioId);
  const todas = await AsyncStorage.getAllKeys();
  await borrarClaves(todas.filter((c) => propias.some((p) => c === p || c.startsWith(p + '_h_'))));
  if (foto) await borrarFotoLocal(foto);
}

export async function olvidarHuerto(usuarioId, huertoId) {
  await borrarClaves(PREFIJOS.map((p) => p + usuarioId + '_h_' + huertoId));
}
