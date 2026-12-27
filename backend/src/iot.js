import { cifrar, descifrar, hayClave } from './cifrado.js';
import { Fallo } from './fallo.js';
import { crearSimulador } from './simulador.js';
import { crearTuya, REGIONES } from './tuya.js';

export const IOT = 'IOT';
export const LECTURAS = 'LECTURAS';
export const HUMEDAD_MINIMA = 30;
const MAX_HISTORIAL = 144;
const PAUSA_AUTO = 3 * 3600000;
const MINUTOS_DEFECTO = 10;
export const MAX_DISPOSITIVOS = 30;

function fechaMadrid(iso) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date(iso));
}

function tapar(id) {
  const s = String(id || '');
  return s.length > 6 ? s.slice(0, 4) + '…' + s.slice(-2) : '…';
}

export function proveedorDe(conexion, { claveIot, pedir, ahora }) {
  if (conexion.modo === 'demo') return crearSimulador(conexion, () => Date.parse(ahora()));
  if (!hayClave(claveIot)) throw new Fallo(503, 'El servidor no tiene activada la conexión con Tuya');
  return crearTuya({
    region: conexion.region,
    accessId: conexion.accessId,
    secreto: descifrar(conexion.secreto, claveIot),
    pedir,
  });
}

export function vista(conexion, lecturas, claveIot) {
  const base = { tuyaDisponible: hayClave(claveIot), regiones: Object.keys(REGIONES) };
  if (!conexion) return { ...base, modo: null, lecturas: {} };
  const r = { ...base, modo: conexion.modo, creado: conexion.creado, lecturas: lecturas || {} };
  if (conexion.modo === 'tuya') {
    r.region = conexion.region;
    r.accessId = tapar(conexion.accessId);
  }
  return r;
}

export async function conectar(cuerpo, deps) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo))
    throw new Fallo(400, 'El cuerpo tiene que ser un objeto JSON');
  const creado = deps.ahora();
  if (cuerpo.modo === 'demo') return { modo: 'demo', creado, demo: {}, abiertas: {}, ultimoAuto: {} };
  if (cuerpo.modo !== 'tuya') throw new Fallo(400, 'modo tiene que ser tuya o demo');
  if (!hayClave(deps.claveIot)) throw new Fallo(503, 'El servidor no tiene activada la conexión con Tuya');
  const { region, accessId, accessSecret } = cuerpo;
  if (!Object.hasOwn(REGIONES, region)) throw new Fallo(400, 'La región de Tuya no es válida');
  if (typeof accessId !== 'string' || !/^[A-Za-z0-9]{6,64}$/.test(accessId.trim()))
    throw new Fallo(400, 'El Access ID no es válido');
  if (typeof accessSecret !== 'string' || !/^[A-Za-z0-9]{6,128}$/.test(accessSecret.trim()))
    throw new Fallo(400, 'El Access Secret no es válido');
  const conexion = {
    modo: 'tuya',
    region,
    accessId: accessId.trim(),
    secreto: cifrar(accessSecret.trim(), deps.claveIot),
    creado,
    abiertas: {},
    ultimoAuto: {},
  };
  await proveedorDe(conexion, deps).probar();
  return conexion;
}

function conDispositivos(parcelas) {
  return parcelas.filter((p) => p.sensor || p.valvula).slice(0, MAX_DISPOSITIVOS);
}

async function leerParcela(proveedor, parcela, anterior, conexion, ahora) {
  const fecha = ahora();
  const l = { fecha, historial: (anterior && anterior.historial) || [] };
  try {
    if (parcela.sensor) Object.assign(l, await proveedor.leer(parcela));
    const abierta = conexion.abiertas[parcela.id];
    if (parcela.valvula) {
      const real = await proveedor.estadoValvula(parcela);
      l.valvula = real === null ? (abierta ? 'abierta' : 'cerrada') : real ? 'abierta' : 'cerrada';
      if (abierta && l.valvula === 'abierta') l.hasta = abierta.hasta;
    }
    if (typeof l.humedad === 'number') l.historial = [...l.historial, [fecha, l.humedad]].slice(-MAX_HISTORIAL);
  } catch (e) {
    l.error = e instanceof Fallo ? e.message : 'No se ha podido leer el dispositivo';
    if (anterior)
      ['humedad', 'temperatura', 'bateria'].forEach((k) => anterior[k] !== undefined && (l[k] = anterior[k]));
  }
  return l;
}

function sinConexion() {
  return new Fallo(409, 'Primero conecta tus sensores');
}

async function cargar(pk, almacen) {
  const conexion = await almacen.leer(pk, IOT);
  if (!conexion) throw sinConexion();
  conexion.abiertas = conexion.abiertas || {};
  conexion.ultimoAuto = conexion.ultimoAuto || {};
  const filas = await almacen.leerTodo(pk);
  const parcelas = filas.filter((f) => f.sk.startsWith('parcelas#')).map((f) => f.datos);
  const lecturas = (await almacen.leer(pk, LECTURAS)) || {};
  return { conexion, parcelas, lecturas };
}

export async function leerTodo(pk, deps) {
  const { conexion, parcelas, lecturas } = await cargar(pk, deps.almacen);
  const proveedor = proveedorDe(conexion, deps);
  const nuevas = {};
  for (const p of conDispositivos(parcelas)) {
    nuevas[p.id] = await leerParcela(proveedor, p, lecturas[p.id], conexion, deps.ahora);
  }
  if (!(await deps.almacen.escribirSiSigue(pk, IOT, conexion))) throw sinConexion();
  await deps.almacen.escribir(pk, LECTURAS, nuevas);
  return { conexion, lecturas: nuevas };
}

function minutosValidos(m) {
  if (m === undefined || m === null || m === '') return null;
  if (typeof m !== 'number' || !isFinite(m) || m < 1 || m > 120)
    throw new Fallo(400, 'Los minutos de riego tienen que estar entre 1 y 120');
  return m;
}

async function abrirValvula(pk, parcela, minutos, { conexion, proveedor, deps, auto }) {
  const ahora = deps.ahora();
  const hasta = new Date(Date.parse(ahora) + minutos * 60000).toISOString();
  const abierta = { hasta, preciso: false, valvula: parcela.valvula };
  conexion.abiertas[parcela.id] = abierta;
  if (!(await deps.almacen.escribirSiSigue(pk, IOT, conexion))) throw sinConexion();
  try {
    abierta.preciso = await proveedor.abrir(parcela, Math.round(minutos * 60));
  } catch (e) {
    abierta.hasta = ahora;
    await deps.almacen.escribirSiSigue(pk, IOT, conexion);
    throw e;
  }
  if (auto) conexion.ultimoAuto[parcela.id] = ahora;
  if (!(await deps.almacen.escribirSiSigue(pk, IOT, conexion))) {
    await proveedor.cerrar(parcela);
    throw sinConexion();
  }
  const riego = {
    id: deps.nuevoId(),
    parcelaId: parcela.id,
    fecha: fechaMadrid(ahora),
    metodo: Number(parcela.goteros) > 0 ? 'Goteo' : 'Manguera',
    minutos,
    notas: auto ? 'Riego automático por humedad baja (válvula IoT)' : 'Riego con la válvula IoT',
  };
  await deps.almacen.escribir(pk, 'riegos#' + riego.id, riego);
  return riego;
}

async function cerrarAbierta(id, abierta, { parcelas, proveedor, siempre }) {
  const parcela = parcelas.find((p) => p.id === id);
  const valvula = abierta.valvula || (parcela && parcela.valvula);
  if (!valvula || (abierta.preciso && !siempre)) return true;
  try {
    await proveedor.cerrar({ id, valvula });
    return true;
  } catch {
    return false;
  }
}

export async function cerrarTodas(pk, deps) {
  if (!(await deps.almacen.leer(pk, IOT))) return;
  const { conexion, parcelas } = await cargar(pk, deps.almacen);
  const abiertas = Object.entries(conexion.abiertas);
  if (!abiertas.length) return;
  const proveedor = proveedorDe(conexion, deps);
  for (const [id, abierta] of abiertas) await cerrarAbierta(id, abierta, { parcelas, proveedor, siempre: true });
}

export async function regar(pk, parcelaId, cuerpo, deps) {
  const { conexion, parcelas } = await cargar(pk, deps.almacen);
  const parcela = parcelas.find((p) => p.id === parcelaId);
  if (!parcela) throw new Fallo(404, 'Esa parcela no existe');
  if (!parcela.valvula) throw new Fallo(409, 'Esa parcela no tiene válvula');
  const minutos = minutosValidos(cuerpo && cuerpo.minutos) || parcela.riegoMinutos || MINUTOS_DEFECTO;
  const proveedor = proveedorDe(conexion, deps);
  return abrirValvula(pk, parcela, minutos, { conexion, proveedor, deps });
}

export async function cerrar(pk, parcelaId, deps) {
  const { conexion, parcelas } = await cargar(pk, deps.almacen);
  const parcela = parcelas.find((p) => p.id === parcelaId);
  if (!parcela) throw new Fallo(404, 'Esa parcela no existe');
  if (!parcela.valvula) throw new Fallo(409, 'Esa parcela no tiene válvula');
  await proveedorDe(conexion, deps).cerrar(parcela);
  delete conexion.abiertas[parcelaId];
  await deps.almacen.escribirSiSigue(pk, IOT, conexion);
}

export async function ciclo(pk, deps) {
  const { conexion, parcelas, lecturas } = await cargar(pk, deps.almacen);
  const proveedor = proveedorDe(conexion, deps);
  const ahora = Date.parse(deps.ahora());
  const sinTiempo = () => Boolean(deps.tope) && Date.parse(deps.ahora()) - ahora > deps.tope;
  const regadas = [];
  for (const [id, abierta] of Object.entries(conexion.abiertas)) {
    const sinParcela = !parcelas.some((p) => p.id === id);
    if (sinTiempo()) break;
    if (!sinParcela && Date.parse(abierta.hasta) > ahora) continue;
    if (await cerrarAbierta(id, abierta, { parcelas, proveedor, siempre: sinParcela })) delete conexion.abiertas[id];
  }
  const nuevas = {};
  for (const p of conDispositivos(parcelas)) {
    if (sinTiempo()) {
      if (lecturas[p.id]) nuevas[p.id] = lecturas[p.id];
      continue;
    }
    const l = await leerParcela(proveedor, p, lecturas[p.id], conexion, deps.ahora);
    nuevas[p.id] = l;
    const minimo = p.humedadMin === undefined ? HUMEDAD_MINIMA : p.humedadMin;
    const ultimo = Date.parse(conexion.ultimoAuto[p.id]) || 0;
    const seca = !l.error && typeof l.humedad === 'number' && l.humedad < minimo;
    if (p.riegoAuto === 'si' && p.valvula && seca && !conexion.abiertas[p.id] && ahora - ultimo >= PAUSA_AUTO) {
      try {
        regadas.push(
          await abrirValvula(pk, p, p.riegoMinutos || MINUTOS_DEFECTO, { conexion, proveedor, deps, auto: true }),
        );
        l.valvula = 'abierta';
        l.hasta = conexion.abiertas[p.id].hasta;
      } catch (e) {
        l.error = e instanceof Fallo ? e.message : 'No se ha podido abrir la válvula';
      }
    }
  }
  if (await deps.almacen.escribirSiSigue(pk, IOT, conexion)) await deps.almacen.escribir(pk, LECTURAS, nuevas);
  return { lecturas: nuevas, regadas };
}
