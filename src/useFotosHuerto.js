import { useRef, useState } from 'react';
import { conHuerto } from './compartir';
import { borrarFotoLocal, fotosEnUso, guardarFotoLocal, leerFotoLocal } from './fotos';
import { nuevoId } from './util';

const ESPERA_COPIA = 3000;

export function useFotosHuerto({ nube, huerto, cola }) {
  const copias = useRef(new Map());
  const [sinSitio, setSinSitio] = useState(false);

  function guardarYSubir(id, datos) {
    const copia = guardarFotoLocal(id, datos);
    copias.current.set(id, copia);
    if (!nube) copia.then((cabe) => setSinSitio(!cabe));
    if (cola.current) cola.current.enviar({ metodo: 'PUT', ruta: '/fotos/' + id, foto: id, cuerpo: { datos } });
  }

  async function subirLocales(datosHuerto) {
    const ids = fotosEnUso(datosHuerto);
    const fotos = await Promise.all(ids.map((id) => leerFotoLocal(id).catch(() => null)));
    ids.forEach((id, i) => fotos[i] && guardarYSubir(id, fotos[i]));
  }

  function subir(datos) {
    const id = nuevoId();
    guardarYSubir(id, datos);
    return id;
  }

  function quitar(id) {
    if (!id) return;
    setSinSitio(false);
    borrarFotoLocal(id).catch(() => {});
    if (cola.current) cola.current.enviar({ metodo: 'DELETE', ruta: '/fotos/' + id });
  }

  function quitarVarias(ids) {
    ids.forEach((id) => (huerto ? borrarFotoLocal(id).catch(() => {}) : quitar(id)));
  }

  async function bajar(id) {
    const rutas = huerto ? [conHuerto('/fotos/' + id, huerto), '/fotos/' + id] : ['/fotos/' + id];
    for (const ruta of rutas) {
      try {
        const r = await nube.api('GET', ruta);
        if (r && r.datos) return r.datos;
      } catch {
        continue;
      }
    }
    return null;
  }

  async function leer(id) {
    if (!id) return null;
    const local = await leerFotoLocal(id).catch(() => null);
    if (local || !nube) return local;
    const bajada = await bajar(id);
    if (bajada) guardarFotoLocal(id, bajada);
    return bajada;
  }

  async function copiar(item) {
    let reloj;
    const limite = new Promise((listo) => (reloj = setTimeout(() => listo(null), ESPERA_COPIA)));
    const ids = (item && item.fotos) || [];
    const leidas = await Promise.all(ids.map((id) => Promise.race([leer(id), limite])));
    clearTimeout(reloj);
    return ids.map((id, i) => ({ id, datos: leidas[i] })).filter((f) => f.datos);
  }

  return {
    sinSitio,
    guardada: (id) => copias.current.get(id),
    guardarYSubir,
    subirLocales,
    subir,
    quitar,
    quitarVarias,
    leer,
    copiar,
  };
}
