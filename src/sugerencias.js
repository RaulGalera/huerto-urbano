import { claveDeCultivo, cultivos, paraSembrar, ultimosDias } from './cultivos';
import { fichasGuia } from './guia';
import { filtrar, mayuscula } from './util';
import { t } from './idioma';

const MAXIMO = 8;

function deMasAMenosUsado(siembras) {
  const veces = {};
  siembras.forEach((s) => {
    const clave = claveDeCultivo(s.cultivo);
    if (clave) veces[clave] = (veces[clave] || 0) + 1;
  });
  const habituales = Object.keys(cultivos);
  return (a, b) =>
    (veces[b.clave] || 0) - (veces[a.clave] || 0) || habituales.indexOf(a.clave) - habituales.indexOf(b.clave);
}

export function sugerirCultivos(texto, mes, idioma, zona, siembras = []) {
  const escrito = texto.trim();
  const fichas = fichasGuia(escrito ? 'todos' : 'mes', mes, idioma, zona).map((f) => ({
    clave: f.clave,
    texto: mayuscula(f.nombre),
  }));
  if (!escrito) fichas.sort(deMasAMenosUsado(siembras));
  const opciones = filtrar(fichas, escrito, (f) => f.texto).slice(0, MAXIMO);
  return { titulo: t(escrito ? 'Cultivos que coinciden' : 'Para sembrar este mes'), opciones };
}

export function paraSembrarAhora(fecha, zona, siembras = []) {
  const acaban = Object.fromEntries(ultimosDias(fecha, zona).map((x) => [x.clave, x.hasta]));
  return paraSembrar(Number(fecha.slice(5, 7)), zona)
    .map((clave) => ({ clave, hasta: acaban[clave] || null }))
    .sort(deMasAMenosUsado(siembras))
    .sort((a, b) => Boolean(b.hasta) - Boolean(a.hasta));
}
