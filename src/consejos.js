import { plagaEnTierra, textoPlagaEnTierra } from './memoriaPlagas';
import { cultivos, infoCultivo, nombreMes } from './cultivos';
import { epocaSiembra, mesesEnZona, puedeHelar, zonaDe } from './clima';
import { fechaCorta, leerFecha } from './util';
import { claveEnCatalogo } from './precios';
import { fichasGuia } from './guia';
import { idioma, t } from './idioma';
import { sigueEnTierra } from './vivas';

export const AMIGAS = [
  ['tomate', 'lechuga'],
  ['tomate', 'zanahoria'],
  ['tomate', 'cebolla'],
  ['tomate', 'ajo'],
  ['tomate', 'puerro'],
  ['pimiento', 'cebolla'],
  ['pimiento', 'zanahoria'],
  ['berenjena', 'judia verde'],
  ['lechuga', 'zanahoria'],
  ['lechuga', 'rabano'],
  ['lechuga', 'fresa'],
  ['lechuga', 'pepino'],
  ['lechuga', 'brocoli'],
  ['zanahoria', 'cebolla'],
  ['zanahoria', 'puerro'],
  ['zanahoria', 'rabano'],
  ['zanahoria', 'guisante'],
  ['zanahoria', 'judia verde'],
  ['fresa', 'ajo'],
  ['fresa', 'cebolla'],
  ['fresa', 'espinaca'],
  ['pepino', 'judia verde'],
  ['calabacin', 'judia verde'],
  ['patata', 'judia verde'],
  ['patata', 'haba'],
  ['acelga', 'cebolla'],
  ['guisante', 'rabano'],
  ['maiz', 'judia verde'],
  ['maiz', 'calabaza'],
  ['maiz', 'guisante'],
  ['maiz', 'haba'],
  ['maiz', 'melon'],
  ['maiz', 'pepino'],
  ['maiz', 'sandia'],
  ['apio', 'berenjena'],
  ['apio', 'col'],
  ['apio', 'espinaca'],
  ['apio', 'judia verde'],
  ['apio', 'pimiento'],
  ['apio', 'puerro'],
  ['apio', 'tomate'],
  ['borraja', 'berenjena'],
  ['borraja', 'espinaca'],
  ['borraja', 'pepino'],
  ['col', 'acelga'],
  ['col', 'cebolla'],
  ['col', 'escarola'],
  ['col', 'espinaca'],
  ['col', 'guisante'],
  ['col', 'judia verde'],
  ['col', 'lechuga'],
  ['col', 'patata'],
  ['col', 'puerro'],
  ['col', 'remolacha'],
  ['escarola', 'ajo'],
  ['escarola', 'berenjena'],
  ['escarola', 'cebolla'],
  ['escarola', 'espinaca'],
  ['escarola', 'puerro'],
  ['nabo', 'guisante'],
  ['nabo', 'lechuga'],
  ['nabo', 'remolacha'],
  ['remolacha', 'ajo'],
  ['remolacha', 'cebolla'],
  ['remolacha', 'lechuga'],
  ['remolacha', 'pepino'],
  ['achicoria', 'espinaca'],
  ['achicoria', 'rabano'],
];

export const ENEMIGAS = [
  ['tomate', 'patata'],
  ['tomate', 'pepino'],
  ['tomate', 'brocoli'],
  ['tomate', 'coliflor'],
  ['judia verde', 'cebolla'],
  ['judia verde', 'ajo'],
  ['judia verde', 'puerro'],
  ['guisante', 'cebolla'],
  ['guisante', 'ajo'],
  ['haba', 'cebolla'],
  ['haba', 'ajo'],
  ['patata', 'calabaza'],
  ['patata', 'pepino'],
  ['patata', 'calabacin'],
  ['fresa', 'coliflor'],
  ['fresa', 'brocoli'],
  ['apio', 'patata'],
  ['apio', 'zanahoria'],
  ['col', 'ajo'],
  ['nabo', 'rabano'],
  ['remolacha', 'judia verde'],
];

const GRUPOS = {
  compuestas: 'hojas y coles',
  crucíferas: 'hojas y coles',
  quenopodiáceas: 'hojas y coles',
  solanáceas: 'frutos',
  cucurbitáceas: 'frutos',
  umbelíferas: 'raíces y bulbos',
  aliáceas: 'raíces y bulbos',
  leguminosas: 'legumbres',
  valerianáceas: 'hojas y coles',
  boragináceas: 'hojas y coles',
  convolvuláceas: 'raíces y bulbos',
};

const ORDEN_ROTACION = ['hojas y coles', 'frutos', 'raíces y bulbos', 'legumbres'];

const RECIENTES = 3;

export function claveCultivoCatalogo(nombre) {
  return claveEnCatalogo(cultivos, nombre);
}

function estaEn(lista, a, b) {
  return lista.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

export function relacion(a, b) {
  const ka = claveCultivoCatalogo(a);
  const kb = claveCultivoCatalogo(b);
  if (!ka || !kb || ka === kb) return null;
  if (estaEn(ENEMIGAS, ka, kb)) return 'enemiga';
  if (estaEn(AMIGAS, ka, kb)) return 'amiga';
  return null;
}

export function familiaDe(nombre) {
  const k = claveCultivoCatalogo(nombre);
  return k ? cultivos[k].familia : null;
}

export function temporadasPrevias(temporadas, id, n = RECIENTES) {
  const actual = temporadas.find((x) => x.id === id);
  if (!actual) return [];
  return temporadas
    .filter((x) => x.inicio < actual.inicio)
    .sort((a, b) => (a.inicio < b.inicio ? 1 : -1))
    .slice(0, n);
}

export function temporadaAnterior(temporadas, id) {
  return temporadasPrevias(temporadas, id, 1)[0] || null;
}

export function grupoDe(nombre) {
  const f = familiaDe(nombre);
  return f ? GRUPOS[f] || null : null;
}

function unicos(lista) {
  const vistos = {};
  return lista.filter((x) => {
    const k = x.trim().toLowerCase();
    if (vistos[k]) return false;
    vistos[k] = true;
    return true;
  });
}

function siembrasEn(datos, parcelaId, temporadaId, sinId) {
  return datos.siembras.filter((s) => s.id !== sinId && s.parcelaId === parcelaId && s.temporadaId === temporadaId);
}

export function repiteFamilia(datos, siembra) {
  const familia = familiaDe(siembra.cultivo);
  if (!familia || !siembra.parcelaId || !siembra.temporadaId) return null;
  for (const tem of temporadasPrevias(datos.temporadas, siembra.temporadaId)) {
    const antes = siembrasEn(datos, siembra.parcelaId, tem.id, siembra.id).filter(
      (s) => familiaDe(s.cultivo) === familia,
    );
    if (antes.length) return { familia, temporada: tem.nombre, cultivos: unicos(antes.map((s) => s.cultivo)) };
  }
  return null;
}

function masRepetido(lista) {
  const cuenta = {};
  lista.forEach((x) => (cuenta[x] = (cuenta[x] || 0) + 1));
  return Object.keys(cuenta).sort(
    (a, b) => cuenta[b] - cuenta[a] || ORDEN_ROTACION.indexOf(a) - ORDEN_ROTACION.indexOf(b),
  )[0];
}

export function siguienteRotacion(datos, parcelaId, temporadaId, mes) {
  if (!parcelaId || !temporadaId) return null;
  for (const tem of temporadasPrevias(datos.temporadas, temporadaId)) {
    const grupos = siembrasEn(datos, parcelaId, tem.id)
      .map((s) => grupoDe(s.cultivo))
      .filter(Boolean);
    if (!grupos.length) continue;
    const grupo = masRepetido(grupos);
    const siguiente = ORDEN_ROTACION[(ORDEN_ROTACION.indexOf(grupo) + 1) % ORDEN_ROTACION.length];
    const delGrupo = Object.keys(cultivos).filter((k) => GRUPOS[cultivos[k].familia] === siguiente);
    const deMes = delGrupo.filter((k) => mesesEnZona(cultivos[k], zonaDe(datos.ajustes)).includes(mes));
    return { grupo, siguiente, temporada: tem.nombre, cultivos: (deMes.length ? deMes : delGrupo).slice(0, 4) };
  }
  return null;
}

function nombresVisibles(claves) {
  const mapa = {};
  fichasGuia('todos', 1, idioma()).forEach((f) => (mapa[f.clave] = f.nombre));
  return claves.map((k) => mapa[k] || k);
}

export function textoRotacion(sig) {
  return (
    t('Rotación: después de') +
    ' ' +
    t(sig.grupo) +
    ' ' +
    t('toca') +
    ' ' +
    t(sig.siguiente) +
    ', ' +
    t('por ejemplo') +
    ' ' +
    nombresVisibles(sig.cultivos).join(', ') +
    '.'
  );
}

function aIso(fecha) {
  const texto = String(fecha || '');
  return /^\d{4}-\d{2}-\d{2}$/.test(texto) ? texto : leerFecha(texto);
}

function mesDe(fecha) {
  const m = Number((aIso(fecha) || '').slice(5, 7));
  return m >= 1 && m <= 12 ? m : new Date().getMonth() + 1;
}

export function vecinas(datos, siembra) {
  const amigas = [];
  const enemigas = [];
  const fecha = aIso(siembra.fecha);
  const coinciden = (s) => {
    const juntas = s.temporadaId === siembra.temporadaId;
    if (!fecha || !s.fecha || s.fecha > fecha) return juntas;
    return sigueEnTierra(s, datos.cosechas || [], fecha);
  };
  datos.siembras
    .filter((s) => s.id !== siembra.id && s.parcelaId === siembra.parcelaId && coinciden(s))
    .forEach((s) => {
      const r = relacion(siembra.cultivo, s.cultivo);
      if (r === 'amiga') amigas.push(s.cultivo);
      if (r === 'enemiga') enemigas.push(s.cultivo);
    });
  return { amigas: unicos(amigas), enemigas: unicos(enemigas) };
}

function yaEsta(lista) {
  return t(lista.length === 1 ? 'que ya está en esta parcela.' : 'que ya están en esta parcela.');
}

function tramosDeMeses(meses) {
  const siguiente = (m) => (m === 12 ? 1 : m + 1);
  const anterior = (m) => (m === 1 ? 12 : m - 1);
  return meses
    .filter((m) => !meses.includes(anterior(m)))
    .map((m) => {
      const tramo = [m];
      while (meses.includes(siguiente(tramo[tramo.length - 1]))) tramo.push(siguiente(tramo[tramo.length - 1]));
      return tramo;
    });
}

function entre(desde, hasta) {
  return idioma() === 'en' ? 'from ' + desde + ' to ' + hasta : 'de ' + desde + ' a ' + hasta;
}

function unir(partes) {
  return partes.length < 2
    ? partes.join('')
    : partes.slice(0, -1).join(', ') + ' ' + t('y') + ' ' + partes[partes.length - 1];
}

export function cuandoMeses(meses) {
  if (meses.length === 12) return t('todo el año');
  const nombre = (m) => t(nombreMes(m));
  const tramos = tramosDeMeses(meses);
  const sueltos = tramos.filter((x) => x.length < 3).flat();
  const largos = tramos.filter((x) => x.length >= 3).map((x) => entre(nombre(x[0]), nombre(x[x.length - 1])));
  return unir([...(sueltos.length ? [t('en') + ' ' + unir(sueltos.map(nombre))] : []), ...largos]);
}

export function consejosEpoca(datos, siembra) {
  const info = infoCultivo(siembra.cultivo);
  const fecha = aIso(siembra.fecha);
  if (!info || !fecha || siembra.id) return [];
  const zona = zonaDe(datos.ajustes);
  const epoca = epocaSiembra(info, fecha, zona);
  if (epoca.todoElAnio) return [];
  if (!epoca.enEpoca)
    return [{ tono: 'mal', texto: t('Fuera de época: en tu clima se siembra') + ' ' + cuandoMeses(epoca.meses) + '.' }];
  const lista = [
    {
      tono: 'bien',
      texto: t('Buen momento: en tu clima se puede sembrar hasta el') + ' ' + fechaCorta(epoca.hasta) + '.',
    },
  ];
  if (info.heladiza && puedeHelar(fecha, zona))
    lista.push({ tono: 'mal', texto: t('En tu zona todavía puede helar: siémbralo en semillero o a cubierto.') });
  return lista;
}

export function consejosSiembra(datos, siembra) {
  if (!siembra || !siembra.parcelaId) return [];
  const sig = siguienteRotacion(datos, siembra.parcelaId, siembra.temporadaId, mesDe(siembra.fecha));
  if (!siembra.cultivo) return sig ? [{ tono: 'bien', texto: textoRotacion(sig) }] : [];
  const lista = consejosEpoca(datos, siembra);
  const rep = repiteFamilia(datos, siembra);
  if (rep) {
    lista.push({
      tono: 'mal',
      texto:
        t('Rotación: en esta parcela hubo') +
        ' ' +
        rep.cultivos.join(', ') +
        ' (' +
        t(rep.familia) +
        ') ' +
        t('en') +
        ' ' +
        rep.temporada +
        '. ' +
        t('Mejor cambiar de familia para no cansar la tierra.'),
    });
    if (sig) lista.push({ tono: 'bien', texto: textoRotacion(sig) });
  } else if (sig && grupoDe(siembra.cultivo) === sig.siguiente) {
    lista.push({
      tono: 'bien',
      texto: t('Buena rotación: después de') + ' ' + t(sig.grupo) + ' ' + t('toca') + ' ' + t(sig.siguiente) + '.',
    });
  }
  const plaga = plagaEnTierra(datos, siembra);
  if (plaga) lista.push({ tono: 'mal', texto: textoPlagaEnTierra(plaga) });
  const v = vecinas(datos, siembra);
  if (v.enemigas.length)
    lista.push({ tono: 'mal', texto: t('Se lleva mal con') + ' ' + v.enemigas.join(', ') + ', ' + yaEsta(v.enemigas) });
  if (v.amigas.length)
    lista.push({ tono: 'bien', texto: t('Se lleva bien con') + ' ' + v.amigas.join(', ') + ', ' + yaEsta(v.amigas) });
  return lista;
}
