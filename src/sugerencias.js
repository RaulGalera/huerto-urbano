import { fichasGuia } from './guia';
import { filtrar } from './util';
import { t } from './idioma';

const MAXIMO = 8;

function mayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function sugerirCultivos(texto, mes, idioma, zona) {
  const escrito = texto.trim();
  const fichas = fichasGuia(escrito ? 'todos' : 'mes', mes, idioma, zona).map((f) => ({
    clave: f.clave,
    texto: mayuscula(f.nombre),
  }));
  const opciones = filtrar(fichas, escrito, (f) => f.texto).slice(0, MAXIMO);
  return { titulo: t(escrito ? 'Cultivos que coinciden' : 'Para sembrar este mes'), opciones };
}
