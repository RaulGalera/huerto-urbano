import { useEffect, useEffectEvent } from 'react';
import { mismoLugar, obtenerClima } from './clima';

export function useClima(datos, guardarAjustes, listo) {
  const { ciudad, clima } = datos.ajustes || {};
  const falta = Boolean(listo && ciudad && !mismoLugar(clima, ciudad));
  const latitud = ciudad ? ciudad.latitud : null;
  const longitud = ciudad ? ciudad.longitud : null;
  const guardarClima = useEffectEvent((nuevo) => guardarAjustes({ clima: nuevo }));
  useEffect(() => {
    if (!falta) return undefined;
    let vivo = true;
    obtenerClima(latitud, longitud)
      .then((nuevo) => vivo && guardarClima(nuevo))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [falta, latitud, longitud]);
}
