import { createContext, useContext, useState } from 'react';

export const SOLO_DUENO = ['parcelas', 'temporadas', 'semillas'];
const LETRAS = /^[A-HJ-NP-Z2-9]{8}$/;

const HuertoContext = createContext({ huerto: null, elegir: () => {} });

export function useHuerto() {
  return useContext(HuertoContext);
}

export function HuertoActivo({ children }) {
  const [huerto, setHuerto] = useState(null);
  const elegir = (h) => setHuerto(h ? { id: h.id, nombre: h.nombre } : null);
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
