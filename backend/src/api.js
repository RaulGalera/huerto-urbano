import { litrosDe } from './litros.js';
import { Fallo } from './fallo.js';
import { huellasDe, paginaBorrar } from './pagina-borrar.js';
import { atenderCompartir, avisarNombre, duenoDe, esFilaCompartir, limpiarCompartir, SOLO_DUENO } from './compartir.js';
import { cerrar, cerrarTodas, conectar, IOT, LECTURAS, leerTodo, regar, vista } from './iot.js';
import {
  TIPOS,
  esId,
  esNombre,
  validarAjustes,
  validarConfig,
  validarElemento,
  validarFoto,
  validarImportacion,
  validarPerfil,
} from './validar.js';

export const MAX_FOTOS_USUARIO = 100;
export const MAX_FILAS_USUARIO = 5000;

const CONFIG = 'CONFIG';
const PROPIAS = ['PERFIL', IOT, LECTURAS];
const BAJA = 'BAJA';
const HORAS_BAJA = 2;
const DISPOSITIVOS = ['sensor', 'valvula', 'humedadMin', 'riegoMinutos', 'riegoAuto'];
const MAX_CUERPO = 1000000;

function pkDe(sub) {
  return 'U#' + sub;
}

function pkBaja(sub) {
  return 'BAJA#' + sub;
}

function segundos(iso) {
  return Math.floor(Date.parse(iso) / 1000);
}

function pkFotos(pk) {
  return 'F#' + pk.slice(2);
}

const SEGURIDAD = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
  'strict-transport-security': 'max-age=31536000',
};

function respuesta(estado, cuerpo) {
  if (cuerpo === undefined) return { statusCode: estado, headers: { ...SEGURIDAD } };
  return {
    statusCode: estado,
    headers: { ...SEGURIDAD, 'content-type': 'application/json' },
    body: JSON.stringify(cuerpo),
  };
}

function trozos(ruta) {
  try {
    return (ruta || '/').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    throw new Fallo(400, 'La ruta no es valida');
  }
}

function estadisticas(filas) {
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

function gruposDe(claims) {
  const g = claims['cognito:groups'];
  if (Array.isArray(g)) return g;
  if (typeof g === 'string')
    return g
      .replace(/[[\]]/g, '')
      .split(/[\s,]+/)
      .filter(Boolean);
  return [];
}

function quienEs(evento) {
  const claims =
    evento.requestContext &&
    evento.requestContext.authorizer &&
    evento.requestContext.authorizer.jwt &&
    evento.requestContext.authorizer.jwt.claims;
  if (!claims || !claims.sub) throw new Fallo(401, 'Falta iniciar sesión');
  const usuario = claims['cognito:username'] || claims.username || claims.sub;
  return {
    sub: claims.sub,
    pk: pkDe(claims.sub),
    usuario,
    nombre: claims.name,
    admin: gruposDe(claims).includes('admin'),
    emitido: Number(claims.iat),
    proveedor: proveedorDe(claims),
  };
}

function proveedorDe(claims) {
  const texto = String(claims.identities || '');
  return /"providerName"\s*:\s*"Google"/.test(texto) ? 'google' : undefined;
}

function soloAdmin(yo) {
  if (!yo.admin) throw new Fallo(403, 'Solo para administradores');
}

function agrupar(filas) {
  const datos = {
    perfil: null,
    temporadas: [],
    parcelas: [],
    siembras: [],
    riegos: [],
    cosechas: [],
    plagas: [],
    semillas: [],
    ajustes: {},
  };
  filas.forEach((f) => {
    if (f.sk === 'PERFIL') datos.perfil = f.datos;
    else if (f.sk === 'AJUSTES') datos.ajustes = f.datos;
    else {
      const tipo = f.sk.split('#')[0];
      if (datos[tipo]) datos[tipo].push(f.datos);
    }
  });
  return datos;
}

function arrastrados(datos, tipo, id) {
  const sks = [tipo + '#' + id];
  let siembras = [];
  if (tipo === 'parcelas') {
    siembras = datos.siembras.filter((s) => s.parcelaId === id);
    datos.riegos.filter((r) => r.parcelaId === id).forEach((r) => sks.push('riegos#' + r.id));
    datos.plagas.filter((x) => x.parcelaId === id).forEach((x) => sks.push('plagas#' + x.id));
  }
  if (tipo === 'temporadas') siembras = datos.siembras.filter((s) => s.temporadaId === id);
  if (tipo === 'siembras') siembras = [{ id }];
  const ids = new Set(siembras.map((s) => s.id));
  siembras.forEach((s) => s.id !== id && sks.push('siembras#' + s.id));
  datos.cosechas.filter((c) => ids.has(c.siembraId)).forEach((c) => sks.push('cosechas#' + c.id));
  return sks;
}

async function perfilDe(yo, almacen, ahora) {
  const guardado = await almacen.leer(yo.pk, 'PERFIL');
  if (!guardado && (await almacen.leer(pkBaja(yo.sub), BAJA))) throw new Fallo(401, 'Esa cuenta se ha borrado');
  if (guardado && yo.emitido <= guardado.rolDesde) yo.admin = guardado.rol === 'admin';
  const rol = yo.admin ? 'admin' : 'usuario';
  if (guardado && guardado.rol === rol) return guardado;
  const perfil = guardado
    ? { ...guardado, rol }
    : { usuario: yo.usuario, nombre: esNombre(yo.nombre) ? yo.nombre.trim() : yo.usuario, rol, creado: ahora() };
  if (!guardado && yo.proveedor) perfil.proveedor = yo.proveedor;
  await almacen.escribir(yo.pk, 'PERFIL', perfil);
  return perfil;
}

async function comprobarHueco(almacen, pk) {
  if ((await almacen.contar(pk)) >= MAX_FILAS_USUARIO)
    throw new Fallo(409, 'Has llegado al máximo de ' + MAX_FILAS_USUARIO + ' registros');
}

const PRIVADOS = ['semillas'];

const CON_FOTOS = ['parcelas', 'siembras', 'cosechas'];

const CON_HIJOS = ['parcelas', 'temporadas', 'siembras'];

const PADRES = {
  siembras: { parcelaId: 'parcelas', temporadaId: 'temporadas' },
  riegos: { parcelaId: 'parcelas' },
  cosechas: { siembraId: 'siembras' },
  plagas: { parcelaId: 'parcelas' },
};

async function comprobarPadres(almacen, pk, tipo, elemento) {
  for (const [campo, padre] of Object.entries(PADRES[tipo] || {})) {
    if (elemento[campo] === undefined) continue;
    if (!(await almacen.leer(pk, padre + '#' + elemento[campo])))
      throw new Fallo(409, 'No existe ' + campo.slice(0, -2) + ' con ese id');
  }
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

function sinDispositivos(parcela) {
  return Object.fromEntries(Object.entries(parcela).filter(([campo]) => !DISPOSITIVOS.includes(campo)));
}

async function atenderFoto(metodo, id, yo, cuerpo, deps) {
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

async function atenderIot(metodo, b, c, yo, cuerpo, deps) {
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

function fotosDe(datos, sks) {
  return sks.flatMap((sk) => {
    const [tipo, id] = sk.split('#');
    const elemento = CON_FOTOS.includes(tipo) && datos[tipo].find((x) => x.id === id);
    return (elemento && elemento.fotos) || [];
  });
}

async function queBorrar(almacen, pk, tipo, id) {
  if (CON_HIJOS.includes(tipo)) {
    const datos = agrupar(await almacen.leerTodo(pk));
    const sks = arrastrados(datos, tipo, id);
    return { sks, fotos: fotosDe(datos, sks) };
  }
  const sk = tipo + '#' + id;
  const elemento = CON_FOTOS.includes(tipo) ? await almacen.leer(pk, sk) : null;
  return { sks: [sk], fotos: (elemento && elemento.fotos) || [] };
}

function conFotosDelDueno(elemento, antes) {
  const resto = { ...elemento };
  delete resto.fotos;
  return antes && antes.fotos ? { ...resto, fotos: antes.fotos } : resto;
}

async function atenderTipo(metodo, a, b, pk, cuerpo, deps, invitado = false) {
  const { almacen, nuevoId } = deps;
  if (!b && metodo === 'GET') {
    const filas = await almacen.leerTodo(pk);
    return respuesta(
      200,
      filas.filter((f) => f.sk.startsWith(a + '#')).map((f) => f.datos),
    );
  }
  if (!b && metodo === 'POST') {
    const datos = cuerpo();
    const limpio = validarElemento(a, datos);
    let id = datos.id;
    if (id !== undefined && !esId(id)) throw new Fallo(400, 'id no es un id válido');
    if (id === undefined) id = nuevoId();
    else if (await almacen.leer(pk, a + '#' + id)) throw new Fallo(409, 'Ya existe un elemento con ese id');
    await comprobarHueco(almacen, pk);
    const elemento = invitado ? conFotosDelDueno({ id, ...limpio }) : { id, ...limpio };
    await comprobarPadres(almacen, pk, a, elemento);
    await almacen.escribir(pk, a + '#' + id, elemento);
    return respuesta(201, elemento);
  }
  if (b && metodo === 'PUT') {
    if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
    const datos = cuerpo();
    if (datos && datos.id !== undefined && datos.id !== b)
      throw new Fallo(400, 'El id del cuerpo no coincide con el de la ruta');
    const pedido = { id: b, ...validarElemento(a, datos) };
    await comprobarPadres(almacen, pk, a, pedido);
    const antes = await almacen.leer(pk, a + '#' + b);
    if (!antes) await comprobarHueco(almacen, pk);
    const elemento = invitado ? conFotosDelDueno(pedido, antes) : pedido;
    await almacen.escribir(pk, a + '#' + b, elemento);
    return respuesta(200, elemento);
  }
  if (b && metodo === 'DELETE') {
    if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
    const { sks, fotos } = await queBorrar(almacen, pk, a, b);
    await almacen.borrarVarios(pk, sks);
    if (fotos.length) await almacen.borrarVarios(pkFotos(pk), [...new Set(fotos)]);
    return respuesta(204);
  }
  throw new Fallo(404, 'Ruta no encontrada');
}

async function esFotoDelHuerto(almacen, pkDueno, id) {
  const filas = await almacen.leerTodo(pkDueno);
  return filas.some((f) => CON_FOTOS.includes(f.sk.split('#')[0]) && (f.datos.fotos || []).includes(id));
}

async function atenderHuerto(metodo, [a, b, c, d], pkDueno, cuerpo, deps) {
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

async function atender(evento, deps) {
  const { almacen, cuentas, ahora, cognito } = deps;
  const metodo = evento.requestContext.http.method;
  if (metodo === 'OPTIONS') return respuesta(204);
  if (metodo === 'GET' && evento.rawPath === '/borrar-cuenta') {
    const html = paginaBorrar(cognito);
    const huellas = huellasDe(html);
    return {
      statusCode: 200,
      headers: {
        ...SEGURIDAD,
        'content-type': 'text/html; charset=utf-8',
        'x-frame-options': 'DENY',
        'content-security-policy':
          "default-src 'none'; style-src " +
          huellas.estilo +
          '; script-src ' +
          huellas.codigo +
          "; connect-src 'self' https://cognito-idp." +
          cognito.region +
          ".amazonaws.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      },
      body: html,
    };
  }
  const partes = trozos(evento.rawPath);
  const yo = quienEs(evento);
  const miPerfil = await perfilDe(yo, almacen, ahora);
  const [a, b, c, d] = partes;
  const cuerpo = () => leerCuerpo(evento);
  const consulta = evento.queryStringParameters || {};
  const pkDueno = await duenoDe(almacen, yo, consulta.huerto);
  if (pkDueno) return atenderHuerto(metodo, partes, pkDueno, cuerpo, deps);

  if (a === 'compartir' && !d) {
    const r = await atenderCompartir(metodo, b, c, yo, miPerfil, cuerpo, deps);
    return respuesta(r.estado, r.cuerpo);
  }

  if (a === 'iot' && !d) return atenderIot(metodo, b, c, yo, cuerpo, deps);
  if (a === 'fotos' && b && !c) return atenderFoto(metodo, b, yo, cuerpo, deps);

  if (a === 'yo' && !b) {
    if (metodo === 'GET') return respuesta(200, { id: yo.sub, ...miPerfil });
    if (metodo === 'PATCH') {
      const cambios = validarPerfil(cuerpo());
      const perfil = { ...miPerfil, ...cambios };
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
  }

  if (a === 'yo' && b === 'datos' && !c && metodo === 'GET') {
    return respuesta(200, agrupar(await almacen.leerTodo(yo.pk)));
  }

  if (a === 'ajustes' && !b && metodo === 'PUT') {
    const ajustes = validarAjustes(cuerpo());
    await almacen.escribir(yo.pk, 'AJUSTES', ajustes);
    return respuesta(200, ajustes);
  }

  if (a === 'importar' && !b && metodo === 'POST') {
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

  if (a === 'config' && !b) {
    if (metodo === 'GET') return respuesta(200, (await almacen.leer(CONFIG, 'GLOBAL')) || {});
    if (metodo === 'PUT') {
      soloAdmin(yo);
      const config = validarConfig(cuerpo());
      await almacen.escribir(CONFIG, 'GLOBAL', config);
      return respuesta(200, config);
    }
  }

  if (a === 'estadisticas' && !b && metodo === 'GET') {
    soloAdmin(yo);
    return respuesta(200, estadisticas(await almacen.leerTodasLasFilas()));
  }

  if (a === 'usuarios' && !c) {
    soloAdmin(yo);
    if (!b && metodo === 'GET') {
      const perfiles = await almacen.leerPerfiles();
      return respuesta(
        200,
        perfiles.map((p) => ({ id: p.pk.slice(2), ...p.datos })),
      );
    }
    if (b) {
      if (!esId(b)) throw new Fallo(400, 'id no es un id válido');
      const pk = pkDe(b);
      if (pk === yo.pk) throw new Fallo(409, 'No puedes cambiar ni borrar tu propio usuario desde aquí');
      const perfil = await almacen.leer(pk, 'PERFIL');
      if (!perfil) throw new Fallo(404, 'Ese usuario no existe');
      if (metodo === 'DELETE') {
        await darDeBaja(b, perfil.usuario, deps);
        return respuesta(204);
      }
      if (metodo === 'PATCH') {
        const datos = cuerpo();
        const rol = datos && datos.rol;
        if (rol !== 'admin' && rol !== 'usuario') throw new Fallo(400, 'El rol tiene que ser admin o usuario');
        await cuentas.cambiarRol(perfil.usuario, rol);
        const nuevo = { ...perfil, rol, rolDesde: segundos(ahora()) };
        await almacen.escribir(pk, 'PERFIL', nuevo);
        return respuesta(200, { id: b, ...nuevo });
      }
    }
  }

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
