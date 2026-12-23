import AsyncStorage from '@react-native-async-storage/async-storage';
import { DANADO } from './lectura';
import { CLAVE_ABIERTO } from './compartir';
import { borrarFotoLocal, fotosEnUso } from './fotos';

const PREFIJOS = [
  'huerto_datos_',
  'huerto_pendientes_',
  'huerto_rechazados_',
  'huerto_sin_subir_',
  'huerto_al_dia_',
  CLAVE_ABIERTO,
];

function fotosDe(texto) {
  try {
    return fotosEnUso(JSON.parse(texto));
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
  await borrarClaves(todas.filter((c) => propias.some((p) => c === p || c === p + DANADO || c.startsWith(p + '_h_'))));
  if (foto) await borrarFotoLocal(foto);
}

export async function olvidarHuertosSinAcceso(usuarioId, conAcceso) {
  const inicio = PREFIJOS[0] + usuarioId + '_h_';
  const guardados = (await AsyncStorage.getAllKeys())
    .filter((c) => c.startsWith(inicio))
    .map((c) => c.slice(inicio.length));
  for (const id of guardados.filter((x) => !conAcceso.includes(x))) await olvidarHuerto(usuarioId, id);
}

export async function olvidarHuerto(usuarioId, huertoId) {
  const claves = PREFIJOS.map((p) => p + usuarioId + '_h_' + huertoId);
  await borrarClaves([...claves, ...claves.map((c) => c + DANADO)]);
}
