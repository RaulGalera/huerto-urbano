import { useEffect, useState } from 'react';
import { CIUDAD_POR_DEFECTO, describirCodigo, obtenerTiempo } from './tiempo';

const VALIDEZ = 15 * 60 * 1000;
const guardados = new Map();

export function olvidarTiempo() {
  guardados.clear();
}

export function tiempoGuardado(latitud, longitud, { ahora = Date.now(), otraVez = false } = {}) {
  const clave = latitud + ',' + longitud;
  const previo = guardados.get(clave);
  if (!otraVez && previo && Math.abs(ahora - previo.hora) < VALIDEZ) return previo.promesa;
  const promesa = obtenerTiempo(latitud, longitud);
  guardados.set(clave, { hora: ahora, promesa });
  promesa.catch(() => {
    const actual = guardados.get(clave);
    if (actual && actual.promesa === promesa) guardados.delete(clave);
  });
  return promesa;
}

export function useTiempo(ciudad) {
  const lugar = ciudad || CIUDAD_POR_DEFECTO;
  const { latitud, longitud, nombre } = lugar;
  const [estado, setEstado] = useState(null);
  useEffect(() => {
    let vivo = true;
    tiempoGuardado(latitud, longitud)
      .then((r) => vivo && setEstado({ nombre, actual: r.actual }))
      .catch(() => vivo && setEstado(null));
    return () => {
      vivo = false;
    };
  }, [latitud, longitud, nombre]);
  return resumirTiempo(estado && estado.nombre === nombre ? estado : null);
}

export function resumirTiempo(estado) {
  if (!estado || !Number.isFinite(Number(estado.actual.temperatura))) return null;
  const codigo = estado.actual.codigo;
  return { nombre: estado.nombre, codigo, grados: Math.round(estado.actual.temperatura), ...describirCodigo(codigo) };
}
