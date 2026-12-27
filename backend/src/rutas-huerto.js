import { Fallo } from './fallo.js';
import { SOLO_DUENO } from './compartir.js';
import { TIPOS, esId } from './validar.js';
import { respuesta } from './respuesta.js';
import { pkFotos } from './identidad.js';
import { CON_FOTOS, agrupar, atenderTipo } from './elementos.js';

const DISPOSITIVOS = ['sensor', 'valvula', 'humedadMin', 'riegoMinutos', 'riegoAuto'];
const PRIVADOS = ['semillas'];

function sinDispositivos(parcela) {
  return Object.fromEntries(Object.entries(parcela).filter(([campo]) => !DISPOSITIVOS.includes(campo)));
}

async function esFotoDelHuerto(almacen, pkDueno, id) {
  const filas = await almacen.leerTodo(pkDueno);
  return filas.some((f) => CON_FOTOS.includes(f.sk.split('#')[0]) && (f.datos.fotos || []).includes(id));
}

export async function atenderHuerto(metodo, [a, b, c, d], pkDueno, cuerpo, deps) {
  const { almacen } = deps;
  if (a === 'yo' && b === 'datos' && !c && metodo === 'GET') {
    const datos = agrupar(await almacen.leerTodo(pkDueno));
    return respuesta(200, {
      ...datos,
      parcelas: datos.parcelas.map(sinDispositivos),
      semillas: [],
      perfil: null,
      ajustes: {},
    });
  }
  if (a === 'fotos' && b && !c && metodo === 'GET') {
    if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
    const foto = (await esFotoDelHuerto(almacen, pkDueno, b)) && (await almacen.leer(pkFotos(pkDueno), b));
    if (!foto) throw new Fallo(404, 'Esa foto no existe');
    return respuesta(200, foto);
  }
  if (TIPOS.includes(a) && !PRIVADOS.includes(a) && !c && !d) {
    if (SOLO_DUENO.includes(a) && metodo !== 'GET')
      throw new Fallo(403, 'Solo quien comparte el huerto puede cambiar parcelas y temporadas');
    if (a === 'parcelas' && !b) {
      const { parcelas } = agrupar(await almacen.leerTodo(pkDueno));
      return respuesta(200, parcelas.map(sinDispositivos));
    }
    return atenderTipo(metodo, a, b, pkDueno, cuerpo, deps, true);
  }
  throw new Fallo(403, 'Eso no se puede hacer en un huerto compartido');
}
