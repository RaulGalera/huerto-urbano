import { Fallo } from './fallo.js';
import { esId, validarFoto } from './validar.js';
import { respuesta } from './respuesta.js';
import { pkFotos } from './identidad.js';

export const MAX_FOTOS_USUARIO = 100;

export async function atenderFoto(metodo, id, yo, cuerpo, deps) {
  const { almacen, ahora } = deps;
  if (!esId(id)) throw new Fallo(400, 'id no es un id válido');
  const pk = pkFotos(yo.pk);
  if (metodo === 'GET') {
    const foto = await almacen.leer(pk, id);
    if (!foto) throw new Fallo(404, 'Esa foto no existe');
    return respuesta(200, foto);
  }
  if (metodo === 'PUT') {
    const foto = { id, ...validarFoto(cuerpo()), fecha: ahora() };
    if (!(await almacen.leer(pk, id)) && (await almacen.contar(pk)) >= MAX_FOTOS_USUARIO)
      throw new Fallo(409, 'Has llegado al máximo de ' + MAX_FOTOS_USUARIO + ' fotos');
    await almacen.escribir(pk, id, foto);
    return respuesta(200, { id, fecha: foto.fecha });
  }
  if (metodo === 'DELETE') {
    await almacen.borrar(pk, id);
    return respuesta(204);
  }
  throw new Fallo(404, 'Ruta no encontrada');
}
