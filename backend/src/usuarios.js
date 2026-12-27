import { Fallo } from './fallo.js';
import { respuesta } from './respuesta.js';
import { esId, validarPerfil } from './validar.js';
import { litrosDe } from './litros.js';
import { avisarNombre, limpiarCompartir } from './compartir.js';
import { cerrarTodas } from './iot.js';
import { BAJA, pkDe, pkBaja, pkFotos, segundos, soloAdmin } from './identidad.js';

const HORAS_BAJA = 2;

export function estadisticas(filas) {
  const r = { usuarios: 0, parcelas: 0, siembras: 0, kilos: 0, litros: 0, porUsuario: {} };
  const parcelas = {};
  const riegos = [];
  filas.forEach((f) => {
    if (!f.pk.startsWith('U#')) return;
    const id = f.pk.slice(2);
    if (f.sk === 'PERFIL') r.usuarios++;
    if (f.sk.startsWith('parcelas#')) {
      r.parcelas++;
      r.porUsuario[id] = (r.porUsuario[id] || 0) + 1;
    }
    if (f.sk.startsWith('siembras#')) r.siembras++;
    if (f.sk.startsWith('cosechas#')) r.kilos += Number(f.datos.kilos) || 0;
    if (f.sk.startsWith('parcelas#')) parcelas[f.pk + '#' + f.sk.slice(9)] = f.datos;
    if (f.sk.startsWith('riegos#')) riegos.push(f);
  });
  riegos.forEach((f) => (r.litros += litrosDe(f.datos, parcelas[f.pk + '#' + f.datos.parcelaId])));
  return r;
}

async function quedaOtroAdmin(almacen, pk) {
  const perfiles = await almacen.leerPerfiles();
  return perfiles.some((p) => p.pk !== pk && p.datos.rol === 'admin');
}

async function borrarTodo(almacen, pk) {
  for (const clave of [pk, pkFotos(pk)]) {
    const filas = await almacen.leerTodo(clave);
    if (clave === pk) await limpiarCompartir(almacen, pk, filas);
    await almacen.borrarVarios(
      clave,
      filas.map((f) => f.sk),
    );
  }
}

async function darDeBaja(sub, usuario, deps) {
  const { almacen, cuentas, ahora } = deps;
  await cerrarTodas(pkDe(sub), deps).catch(() => {});
  await cuentas.borrar(usuario);
  await borrarTodo(almacen, pkDe(sub));
  await almacen.escribir(pkBaja(sub), BAJA, { fecha: ahora() }, segundos(ahora()) + HORAS_BAJA * 3600);
  await borrarTodo(almacen, pkDe(sub));
}

export async function atenderPerfil(metodo, yo, miPerfil, cuerpo, deps) {
  const { almacen } = deps;
  if (metodo === 'GET') return respuesta(200, { id: yo.sub, ...miPerfil });
  if (metodo === 'PATCH') {
    const perfil = { ...miPerfil, ...validarPerfil(cuerpo()) };
    await almacen.escribir(yo.pk, 'PERFIL', perfil);
    if (perfil.nombre !== miPerfil.nombre) await avisarNombre(almacen, yo, perfil);
    return respuesta(200, { id: yo.sub, ...perfil });
  }
  if (metodo === 'DELETE') {
    if (yo.admin && !(await quedaOtroAdmin(almacen, yo.pk)))
      throw new Fallo(409, 'Tiene que quedar al menos un administrador');
    await darDeBaja(yo.sub, yo.usuario, deps);
    return respuesta(204);
  }
  throw new Fallo(404, 'Ruta no encontrada');
}

async function cambiarRol(id, perfil, cuerpo, { almacen, cuentas, ahora }) {
  const datos = cuerpo();
  const rol = datos && datos.rol;
  if (rol !== 'admin' && rol !== 'usuario') throw new Fallo(400, 'El rol tiene que ser admin o usuario');
  await cuentas.cambiarRol(perfil.usuario, rol);
  const nuevo = { ...perfil, rol, rolDesde: segundos(ahora()) };
  await almacen.escribir(pkDe(id), 'PERFIL', nuevo);
  return respuesta(200, { id, ...nuevo });
}

export async function atenderUsuarios(metodo, id, yo, cuerpo, deps) {
  const { almacen } = deps;
  soloAdmin(yo);
  if (!id && metodo === 'GET') {
    const perfiles = await almacen.leerPerfiles();
    return respuesta(
      200,
      perfiles.map((p) => ({ id: p.pk.slice(2), ...p.datos })),
    );
  }
  if (!id) throw new Fallo(404, 'Ruta no encontrada');
  if (!esId(id)) throw new Fallo(400, 'id no es un id válido');
  if (pkDe(id) === yo.pk) throw new Fallo(409, 'No puedes cambiar ni borrar tu propio usuario desde aquí');
  const perfil = await almacen.leer(pkDe(id), 'PERFIL');
  if (!perfil) throw new Fallo(404, 'Ese usuario no existe');
  if (metodo === 'DELETE') {
    await darDeBaja(id, perfil.usuario, deps);
    return respuesta(204);
  }
  if (metodo === 'PATCH') return cambiarRol(id, perfil, cuerpo, deps);
  throw new Fallo(404, 'Ruta no encontrada');
}
