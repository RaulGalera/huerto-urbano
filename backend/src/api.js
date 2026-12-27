import { Fallo } from './fallo.js';
import { respuestaBorrar } from './borrar-cuenta.js';
import { atenderCompartir, duenoDe, esFilaCompartir } from './compartir.js';
import { IOT, LECTURAS } from './iot.js';
import { TIPOS, validarAjustes, validarConfig, validarImportacion } from './validar.js';
import { respuesta } from './respuesta.js';
import { quienEs, soloAdmin, perfilDe } from './identidad.js';
import { agrupar, atenderTipo } from './elementos.js';
import { atenderFoto } from './rutas-fotos.js';
import { atenderIot } from './rutas-iot.js';
import { atenderHuerto } from './rutas-huerto.js';
import { atenderPerfil, atenderUsuarios, estadisticas } from './usuarios.js';

const CONFIG = 'CONFIG';
const PROPIAS = ['PERFIL', IOT, LECTURAS];
const MAX_CUERPO = 1000000;

function trozos(ruta) {
  try {
    return (ruta || '/').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    throw new Fallo(400, 'La ruta no es valida');
  }
}

function leerCuerpo(evento) {
  if (!evento.body) return undefined;
  const texto = evento.isBase64Encoded ? Buffer.from(evento.body, 'base64').toString('utf8') : evento.body;
  if (texto.length > MAX_CUERPO) throw new Fallo(413, 'La petición es demasiado grande');
  try {
    return JSON.parse(texto);
  } catch {
    throw new Fallo(400, 'El cuerpo no es JSON válido');
  }
}

async function importar(yo, cuerpo, almacen) {
  const { elementos, ajustes } = validarImportacion(cuerpo());
  const antes = (await almacen.leerTodo(yo.pk)).filter(
    (f) => !PROPIAS.includes(f.sk) && !esFilaCompartir(f.sk) && (ajustes || f.sk !== 'AJUSTES'),
  );
  const filas = elementos.map((e) => ({ sk: e.tipo + '#' + e.id, datos: e.datos }));
  if (ajustes) filas.push({ sk: 'AJUSTES', datos: ajustes });
  await almacen.escribirVarios(yo.pk, filas);
  const nuevas = new Set(filas.map((f) => f.sk));
  await almacen.borrarVarios(
    yo.pk,
    antes.map((f) => f.sk).filter((sk) => !nuevas.has(sk)),
  );
  return respuesta(200, { importados: elementos.length });
}

async function atenderConfig(metodo, yo, cuerpo, almacen) {
  if (metodo === 'GET') return respuesta(200, (await almacen.leer(CONFIG, 'GLOBAL')) || {});
  if (metodo !== 'PUT') throw new Fallo(404, 'Ruta no encontrada');
  soloAdmin(yo);
  const config = validarConfig(cuerpo());
  await almacen.escribir(CONFIG, 'GLOBAL', config);
  return respuesta(200, config);
}

async function atenderMiHuerto(metodo, [a, b, c], yo, cuerpo, almacen) {
  if (a === 'yo' && b === 'datos' && !c && metodo === 'GET')
    return respuesta(200, agrupar(await almacen.leerTodo(yo.pk)));
  if (a === 'importar' && !b && metodo === 'POST') return importar(yo, cuerpo, almacen);
  if (a === 'ajustes' && !b && metodo === 'PUT') {
    const ajustes = validarAjustes(cuerpo());
    await almacen.escribir(yo.pk, 'AJUSTES', ajustes);
    return respuesta(200, ajustes);
  }
  return null;
}

async function atender(evento, dependencias) {
  const { huerto, huella } = evento.queryStringParameters || {};
  const deps = { ...dependencias, huella };
  const { almacen, ahora, cognito } = deps;
  const metodo = evento.requestContext.http.method;
  if (metodo === 'OPTIONS') return respuesta(204);
  if (metodo === 'GET' && evento.rawPath === '/borrar-cuenta') return respuestaBorrar(cognito);

  const partes = trozos(evento.rawPath);
  const yo = quienEs(evento);
  const miPerfil = await perfilDe(yo, almacen, ahora);
  const [a, b, c, d] = partes;
  const cuerpo = () => leerCuerpo(evento);

  const pkDueno = await duenoDe(almacen, yo, huerto);
  if (pkDueno) return atenderHuerto(metodo, partes, pkDueno, cuerpo, deps);

  if (a === 'compartir' && !d) {
    const r = await atenderCompartir(metodo, b, c, yo, miPerfil, cuerpo, deps);
    return respuesta(r.estado, r.cuerpo);
  }
  if (a === 'iot' && !d) return atenderIot(metodo, b, c, yo, cuerpo, deps);
  if (a === 'fotos' && b && !c) return atenderFoto(metodo, b, yo, cuerpo, deps);
  if (a === 'yo' && !b) return atenderPerfil(metodo, yo, miPerfil, cuerpo, deps);
  if (a === 'config' && !b) return atenderConfig(metodo, yo, cuerpo, almacen);
  if (a === 'usuarios' && !c) return atenderUsuarios(metodo, b, yo, cuerpo, deps);
  if (a === 'estadisticas' && !b && metodo === 'GET') {
    soloAdmin(yo);
    return respuesta(200, estadisticas(await almacen.leerTodasLasFilas()));
  }

  const mio = await atenderMiHuerto(metodo, partes, yo, cuerpo, almacen);
  if (mio) return mio;
  if (TIPOS.includes(a) && !c) return atenderTipo(metodo, a, b, yo.pk, cuerpo, deps);
  throw new Fallo(404, 'Ruta no encontrada');
}

export async function responder(evento, deps) {
  try {
    return await atender(evento, deps);
  } catch (e) {
    if (e instanceof Fallo) return respuesta(e.estado, { error: e.message });
    (deps.registrar || console.error)('Error interno: ' + (e && e.name));
    return respuesta(500, { error: 'Error interno' });
  }
}
