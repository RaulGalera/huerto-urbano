import { Fallo } from './fallo.js';
import { cerrar, cerrarTodas, conectar, IOT, LECTURAS, leerTodo, regar, vista } from './iot.js';
import { esId } from './validar.js';
import { respuesta } from './respuesta.js';

export async function atenderIot(metodo, b, c, yo, cuerpo, deps) {
  const { almacen, claveIot } = deps;
  if (!b && metodo === 'GET') {
    const conexion = await almacen.leer(yo.pk, IOT);
    return respuesta(200, vista(conexion, conexion && (await almacen.leer(yo.pk, LECTURAS)), claveIot));
  }
  if (!b && metodo === 'PUT') {
    const conexion = await conectar(cuerpo(), deps);
    await cerrarTodas(yo.pk, deps).catch(() => {});
    await almacen.escribir(yo.pk, IOT, conexion);
    await almacen.borrar(yo.pk, LECTURAS);
    return respuesta(200, vista(conexion, {}, claveIot));
  }
  if (!b && metodo === 'DELETE') {
    await cerrarTodas(yo.pk, deps).catch(() => {});
    await almacen.borrarVarios(yo.pk, [IOT, LECTURAS]);
    return respuesta(204);
  }
  if (b === 'leer' && !c && metodo === 'POST') {
    const { conexion, lecturas } = await leerTodo(yo.pk, deps);
    return respuesta(200, vista(conexion, lecturas, claveIot));
  }
  if ((b === 'regar' || b === 'cerrar') && esId(c) && metodo === 'POST') {
    if (b === 'cerrar') {
      await cerrar(yo.pk, c, deps);
      return respuesta(204);
    }
    return respuesta(200, { riego: await regar(yo.pk, c, cuerpo(), deps) });
  }
  throw new Fallo(404, 'Ruta no encontrada');
}
