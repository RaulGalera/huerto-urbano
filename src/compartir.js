import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SOLO_DUENO = ['parcelas', 'temporadas', 'semillas'];
export const CLAVE_ABIERTO = 'huerto_abierto_';
const LETRAS = /^[A-HJ-NP-Z2-9]{8}$/;

const HuertoContext = createContext({ huerto: null, elegir: () => {} });

export function useHuerto() {
  return useContext(HuertoContext);
}

async function leerAbierto(usuarioId) {
  try {
    const h = JSON.parse(await AsyncStorage.getItem(CLAVE_ABIERTO + usuarioId));
    return h && typeof h.id === 'string' && typeof h.nombre === 'string' ? { id: h.id, nombre: h.nombre } : null;
  } catch {
    return null;
  }
}

function recordarAbierto(usuarioId, huerto) {
  const clave = CLAVE_ABIERTO + usuarioId;
  const hecho = huerto ? AsyncStorage.setItem(clave, JSON.stringify(huerto)) : AsyncStorage.removeItem(clave);
  hecho.catch(() => {});
}

export function HuertoActivo({ usuarioId = null, children }) {
  const [huerto, setHuerto] = useState(null);
  const [leido, setLeido] = useState(usuarioId === null);

  useEffect(() => {
    if (usuarioId === null) return undefined;
    let vigente = true;
    leerAbierto(usuarioId).then((h) => {
      if (!vigente) return;
      setHuerto(h);
      setLeido(true);
    });
    return () => {
      vigente = false;
    };
  }, [usuarioId]);

  function elegir(h) {
    const nuevo = h ? { id: h.id, nombre: h.nombre } : null;
    setHuerto(nuevo);
    if (usuarioId !== null) recordarAbierto(usuarioId, nuevo);
  }

  if (!leido) return null;
  return <HuertoContext.Provider value={{ huerto, elegir }}>{children(huerto, elegir)}</HuertoContext.Provider>;
}

export function sufijoHuerto(huerto) {
  return huerto ? '_h_' + huerto.id : '';
}

export function conHuerto(ruta, huerto) {
  return huerto ? ruta + '?huerto=' + encodeURIComponent(huerto.id) : ruta;
}

export function puedeCambiar(huerto, tipo) {
  return !huerto || !SOLO_DUENO.includes(tipo);
}

export function limpiarCodigo(texto) {
  return String(texto || '')
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

export function codigoValido(texto) {
  return LETRAS.test(limpiarCodigo(texto));
}

export function verCodigo(codigo) {
  return codigo ? codigo.slice(0, 4) + '-' + codigo.slice(4) : '';
}

export function crearCompartir(nube) {
  return {
    leer: () => nube.api('GET', '/compartir'),
    invitar: () => nube.api('POST', '/compartir/invitacion'),
    quitarInvitacion: () => nube.api('DELETE', '/compartir/invitacion'),
    unirse: (codigo) => nube.api('POST', '/compartir/unirse', { codigo: limpiarCodigo(codigo) }),
    sacar: (id) => nube.api('DELETE', '/compartir/miembros/' + encodeURIComponent(id)),
    salir: (id) => nube.api('DELETE', '/compartir/huertos/' + encodeURIComponent(id)),
  };
}
