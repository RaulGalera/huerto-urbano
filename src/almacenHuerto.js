import AsyncStorage from '@react-native-async-storage/async-storage';
import { sufijoHuerto } from './compartir';
import { ID_INVITADO } from './contextoCuenta';
import { claveDatos, leerDatos } from './copiaLocal';
import { fotosEnUso, vaciarCopiasDeFotos } from './fotos';
import { leerJson, leerTexto } from './lectura';

export function crearAlmacenHuerto({ usuarioId, huerto, conNube, fotosPorSubir }) {
  const dueno = usuarioId + sufijoHuerto(huerto);
  const claves = {
    datos: claveDatos(dueno),
    pendientes: 'huerto_pendientes_' + dueno,
    rechazos: 'huerto_rechazados_' + dueno,
    sinSubir: 'huerto_sin_subir_' + dueno,
    alDia: 'huerto_al_dia_' + dueno,
  };

  async function escribir(clave, valor) {
    const texto = JSON.stringify(valor);
    try {
      await AsyncStorage.setItem(clave, texto);
    } catch (e) {
      if (!conNube) throw e;
      await vaciarCopiasDeFotos([...fotosEnUso(await leerDatos(ID_INVITADO)), ...fotosPorSubir()]);
      await AsyncStorage.setItem(clave, texto);
    }
  }

  return {
    claveDatos: claves.datos,
    leerDatos: () => leerJson(claves.datos),
    hayDatos: async () => Boolean(await leerTexto(claves.datos)),
    guardarDatos: (datos) => escribir(claves.datos, datos),
    leerPendientes: () => leerJson(claves.pendientes, []),
    guardarPendientes: (lista) => escribir(claves.pendientes, lista),
    leerRechazos: () => leerJson(claves.rechazos, []),
    guardarRechazos: (lista) => escribir(claves.rechazos, lista),
    leerSinSubir: () => leerJson(claves.sinSubir, {}),
    async guardarSinSubir(lista) {
      if (Object.keys(lista).length) await escribir(claves.sinSubir, lista);
      else await AsyncStorage.removeItem(claves.sinSubir);
    },
    estaAlDia: async () => Boolean(await leerTexto(claves.alDia)),
    marcarAlDia: () => AsyncStorage.setItem(claves.alDia, '1').catch(() => {}),
  };
}
