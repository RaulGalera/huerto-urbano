import { espacioDeParcela, metrosPorPlanta } from './cantidades';
import { claveCultivoCatalogo, grupoDe, repiteFamilia, siguienteRotacion, vecinas } from './consejos';
import { t } from './idioma';
import { nombreProblema, plagaEnTierra } from './memoriaPlagas';
import { leerFecha, leerNumero } from './util';

const MAX_PARCELAS = 3;
const PUNTOS = { repite: -4, enemigas: -3, lleno: -3, plaga: -3, toca: 2, amigas: 1, cabe: 1 };

function motivosDe(datos, siembra, parcela) {
  const { cultivo, temporadaId, fecha } = siembra;
  const aqui = { cultivo, temporadaId, parcelaId: parcela.id };
  const motivos = [];
  const repite = repiteFamilia(datos, aqui);
  if (repite)
    motivos.push({
      id: 'repite',
      texto: t('hubo') + ' ' + repite.cultivos.join(', ').toLowerCase() + ' ' + t('en') + ' ' + repite.temporada,
    });
  const plaga = plagaEnTierra(datos, { ...aqui, fecha });
  if (plaga) motivos.push({ id: 'plaga', texto: t('hubo') + ' ' + nombreProblema(plaga.id).toLowerCase() });
  const { amigas, enemigas } = vecinas(datos, { ...aqui, fecha });
  if (enemigas.length)
    motivos.push({ id: 'enemigas', texto: t('se lleva mal con') + ' ' + enemigas.join(', ').toLowerCase() });
  const sitio = espacioDeParcela(datos, parcela, fecha);
  const necesita = (leerNumero(siembra.cantidad) || 1) * metrosPorPlanta(claveCultivoCatalogo(cultivo));
  const cabe = !sitio || sitio.libre >= necesita;
  if (!cabe) motivos.push({ id: 'lleno', texto: t('no queda sitio') });
  const rotacion = siguienteRotacion(datos, parcela.id, temporadaId, Number(fecha.slice(5, 7)));
  if (!repite && rotacion && grupoDe(cultivo) === rotacion.siguiente)
    motivos.push({ id: 'toca', texto: t('le toca por rotación') });
  if (amigas.length)
    motivos.push({ id: 'amigas', texto: t('se lleva bien con') + ' ' + amigas.join(', ').toLowerCase() });
  if (sitio && cabe) motivos.push({ id: 'cabe', texto: t('hay sitio') });
  return motivos;
}

export function dondeSembrar(datos, valores) {
  const fecha = leerFecha(valores.fecha) || valores.fecha;
  if (datos.parcelas.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return [];
  if (!claveCultivoCatalogo(valores.cultivo || '')) return [];
  const lista = datos.parcelas.map((parcela) => {
    const motivos = motivosDe(datos, { ...valores, fecha }, parcela);
    return {
      id: parcela.id,
      nombre: parcela.nombre,
      motivos,
      puntos: motivos.reduce((a, m) => a + PUNTOS[m.id], 0),
    };
  });
  if (lista.every((x) => x.puntos === lista[0].puntos)) return [];
  const orden = lista.sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre));
  const buenas = orden.filter((x) => x.puntos >= 0);
  return (buenas.length ? buenas : orden.slice(0, 1)).slice(0, MAX_PARCELAS);
}

export function textoMotivos(motivos) {
  if (!motivos.length) return t('Sin pegas');
  const texto = motivos
    .slice(0, 2)
    .map((m) => m.texto)
    .join(', ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
