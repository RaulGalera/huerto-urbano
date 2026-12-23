import { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fechaLocal } from './util';
import { borrarFotoLocal, fotosEnUso, guardarFotoLocal, leerFotoLocal, vaciarCopiasDeFotos } from './fotos';
import { juntarLluvias } from './tiempo';
import { CuentaContext, ID_INVITADO } from './contextoCuenta';
import { riegosAutomaticos } from './riego';
import { olvidarHuerto } from './limpiar';
import { completar, juntarGuardados, mandarCompatible } from './compatibilidad';
import { conHuerto, puedeCambiar, sufijoHuerto } from './compartir';
import { crearCola } from './cola';

export { crearCola };

const CLAVE_ANTIGUA = 'huerto_datos_v1';
const LISTAS = ['temporadas', 'parcelas', 'siembras', 'riegos', 'cosechas', 'plagas', 'semillas'];

const ESPERA_COPIA = 3000;

export function tieneDatos(d) {
  return Boolean(d) && LISTAS.some((l) => (d[l] || []).length > 0);
}

export function soloDatos(d) {
  const r = { ajustes: d.ajustes || {} };
  LISTAS.forEach((l) => (r[l] = d[l] || []));
  return r;
}

export async function datosLocalesDe(nombreUsuario) {
  const texto = await AsyncStorage.getItem('huerto_usuarios');
  const lista = texto ? JSON.parse(texto) : [];
  const cuenta = lista.find((u) => u.usuario.toLowerCase() === String(nombreUsuario).toLowerCase());
  const datos = cuenta ? await AsyncStorage.getItem(claveDatos(cuenta.id)) : await AsyncStorage.getItem(CLAVE_ANTIGUA);
  return datos ? JSON.parse(datos) : null;
}

export function rutaDe(op) {
  const [tipo, id] = String(op.ruta || '')
    .split('?')[0]
    .split('/')
    .filter(Boolean);
  return { tipo, id };
}

function conElemento(datos, op) {
  const { tipo, id } = rutaDe(op);
  if (op.metodo !== 'PUT' || !LISTAS.includes(tipo) || !op.cuerpo || op.cuerpo.id !== id) return datos;
  const lista = datos[tipo] || [];
  const nueva = lista.some((x) => x.id === id)
    ? lista.map((x) => (x.id === id ? op.cuerpo : x))
    : [...lista, op.cuerpo];
  return { ...datos, [tipo]: nueva };
}

export function conRechazados(datos, rechazos) {
  return rechazos.reduce(conElemento, datos);
}

export function cambiosDe(antes, ahora) {
  const claves = [...new Set([...Object.keys(antes), ...Object.keys(ahora)])];
  const distintas = claves.filter((c) => JSON.stringify(antes[c]) !== JSON.stringify(ahora[c]));
  return Object.fromEntries(distintas.map((c) => [c, ahora[c] === undefined ? null : ahora[c]]));
}

export function conCambios(ajustes, cambios) {
  return Object.fromEntries(Object.entries({ ...ajustes, ...cambios }).filter(([, v]) => v !== null));
}

export function conPendientes(datos, ops) {
  return ops.reduce((d, op) => {
    const { tipo, id } = rutaDe(op);
    if (tipo === 'importar') return { ...d, ...soloDatos(op.cuerpo) };
    if (tipo === 'ajustes') return { ...d, ajustes: op.cambios ? conCambios(d.ajustes, op.cambios) : op.cuerpo };
    if (op.metodo === 'DELETE' && LISTAS.includes(tipo)) return sinElemento({ ...vacio, ...d }, tipo, id);
    return conElemento(d, op);
  }, datos);
}

export function claveDatos(usuarioId) {
  return 'huerto_datos_' + usuarioId;
}

export async function leerDatos(usuarioId) {
  const texto = await AsyncStorage.getItem(claveDatos(usuarioId));
  return texto ? { ...vacio, ...JSON.parse(texto) } : vacio;
}

export const vacio = {
  temporadas: [],
  parcelas: [],
  siembras: [],
  riegos: [],
  cosechas: [],
  plagas: [],
  semillas: [],
  ajustes: {},
};

export function sinElemento(d, tipo, id) {
  const n = { ...d, [tipo]: d[tipo].filter((x) => x.id !== id) };
  if (tipo === 'parcelas') {
    n.riegos = n.riegos.filter((r) => r.parcelaId !== id);
    n.plagas = n.plagas.filter((x) => x.parcelaId !== id);
  }
  if (tipo === 'parcelas' || tipo === 'temporadas') {
    const campo = tipo === 'parcelas' ? 'parcelaId' : 'temporadaId';
    const siembrasBorradas = n.siembras.filter((s) => s[campo] === id).map((s) => s.id);
    n.siembras = n.siembras.filter((s) => s[campo] !== id);
    n.cosechas = n.cosechas.filter((c) => !siembrasBorradas.includes(c.siembraId));
  }
  if (tipo === 'siembras') n.cosechas = n.cosechas.filter((c) => c.siembraId !== id);
  return n;
}

const DatosContext = createContext(null);

export function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function hoy() {
  return fechaLocal();
}

export function DatosProvider({ usuarioId, migrar, huerto = null, onSinAcceso, children }) {
  const cuenta = useContext(CuentaContext);
  const nube = cuenta && cuenta.nube;
  const nombreUsuario = cuenta && cuenta.usuario ? cuenta.usuario.usuario : '';
  const [datos, setDatos] = useState(vacio);
  const [cargado, setCargado] = useState(false);
  const [rechazos, setRechazos] = useState([]);
  const cola = useRef(null);
  const copias = useRef(new Map());
  const ajustesEnviados = useRef(null);
  const sufijo = sufijoHuerto(huerto);
  const claveRechazos = 'huerto_rechazados_' + usuarioId + sufijo;
  const claveSinSubir = 'huerto_sin_subir_' + usuarioId + sufijo;
  const claveLocal = claveDatos(usuarioId) + sufijo;

  async function leerRechazos() {
    return JSON.parse((await AsyncStorage.getItem(claveRechazos)) || '[]');
  }

  async function guardarRechazos(lista) {
    setRechazos(lista);
    await escribir(claveRechazos, lista);
  }

  async function escribir(clave, valor) {
    const texto = JSON.stringify(valor);
    try {
      await AsyncStorage.setItem(clave, texto);
    } catch (e) {
      if (!nube) throw e;
      await vaciarCopiasDeFotos([...fotosEnUso(await leerDatos(ID_INVITADO)), ...fotosPorSubir()]);
      await AsyncStorage.setItem(clave, texto);
    }
  }

  async function leerSinSubir() {
    return JSON.parse((await AsyncStorage.getItem(claveSinSubir)) || '{}');
  }

  async function guardarSinSubir(lista) {
    if (Object.keys(lista).length) await escribir(claveSinSubir, lista);
    else await AsyncStorage.removeItem(claveSinSubir);
  }

  function fotosPorSubir() {
    return cola.current ? cola.current.pendientes().flatMap((op) => (op.foto ? [op.foto] : [])) : [];
  }

  async function sinLaFoto({ cuerpo, ...op }) {
    const guardada = op.foto && (await copias.current.get(op.foto));
    return guardada || !cuerpo ? op : { ...op, cuerpo };
  }

  async function conLaFoto(op) {
    if (!op.foto || op.cuerpo) return op;
    const datosFoto = await leerFotoLocal(op.foto);
    return datosFoto ? { ...op, cuerpo: { datos: datosFoto } } : null;
  }

  async function conLosAjustesDeOtros({ cambios, ...op }) {
    if (!cambios) return op;
    const { ajustes } = await nube.api('GET', '/yo/datos');
    return { ...op, cuerpo: conCambios(ajustes, cambios) };
  }

  async function mandar(pendiente) {
    const op = await conLaFoto(await conLosAjustesDeOtros(pendiente));
    if (!op) return;
    const nuevos = await mandarCompatible(nube, op);
    if (Object.keys(nuevos).length) await guardarSinSubir(juntarGuardados(await leerSinSubir(), nuevos));
  }

  async function traerRemotos() {
    const parar = cola.current.grabar();
    try {
      const remotos = soloDatos(await nube.api('GET', conHuerto('/yo/datos', huerto)));
      return conPendientes(remotos, parar());
    } finally {
      parar();
    }
  }

  async function traerCompletos() {
    const remotos = await traerRemotos();
    const { datos: completos, quedan, pendientes } = completar(remotos, await leerSinSubir());
    await guardarSinSubir(quedan);
    const [primero, ...resto] = pendientes;
    if (primero) {
      await cola.current.enviar({ ...primero, ruta: conHuerto(primero.ruta, huerto) });
      const [, tipo, id] = primero.ruta.split('/');
      if (!(await leerSinSubir())[tipo + '/' + id]) resto.forEach((op) => enviar(op.metodo, op.ruta, op.cuerpo));
    }
    return completos;
  }

  if (nube && !cola.current) {
    const clave = 'huerto_pendientes_' + usuarioId + sufijo;
    cola.current = crearCola({
      nube,
      mandar,
      paraGuardar: sinLaFoto,
      leer: async () => JSON.parse((await AsyncStorage.getItem(clave)) || '[]'),
      guardar: (lista) => escribir(clave, lista),
      rechazar: async (op, e) =>
        guardarRechazos([...(await leerRechazos()), { ...(await sinLaFoto(op)), motivo: e.message }]),
    });
  }

  function enviar(metodo, ruta, cuerpo, propio) {
    const destino = propio ? ruta : conHuerto(ruta, huerto);
    if (cola.current) cola.current.enviar({ metodo, ruta: destino, cuerpo });
  }

  function guardarYSubirFoto(id, datosFoto) {
    copias.current.set(id, guardarFotoLocal(id, datosFoto));
    if (cola.current)
      cola.current.enviar({ metodo: 'PUT', ruta: '/fotos/' + id, foto: id, cuerpo: { datos: datosFoto } });
  }

  async function subirFotosLocales(d) {
    const ids = fotosEnUso(d);
    const fotos = await Promise.all(ids.map((id) => leerFotoLocal(id).catch(() => null)));
    ids.forEach((id, i) => fotos[i] && guardarYSubirFoto(id, fotos[i]));
  }

  async function traerDeLaNube(locales) {
    const ok = await cola.current.vaciar();
    if (!ok) return;
    const remotos = await traerCompletos();
    if (huerto) {
      setDatos({ ...conRechazados(remotos, await leerRechazos()), ajustes: {} });
      return;
    }
    const vacioRemoto = !tieneDatos(remotos) && Object.keys(remotos.ajustes || {}).length === 0;
    if (vacioRemoto) {
      const paraSubir = tieneDatos(locales) ? locales : await datosLocalesDe(nombreUsuario);
      if (tieneDatos(paraSubir)) {
        const subir = soloDatos(paraSubir);
        await mandar({ metodo: 'POST', ruta: '/importar', cuerpo: subir });
        ajustesEnviados.current = JSON.stringify(subir.ajustes);
        setDatos({ ...vacio, ...subir });
        await subirFotosLocales(subir);
        return;
      }
    }
    const nuevos = conRechazados(remotos, await leerRechazos());
    ajustesEnviados.current = JSON.stringify(nuevos.ajustes);
    setDatos(nuevos);
  }

  async function reintentarRechazos() {
    const lista = await leerRechazos();
    await guardarRechazos([]);
    lista.forEach(({ motivo: _, ...op }) => cola.current.enviar(op));
  }

  async function descartarRechazos() {
    await guardarRechazos([]);
    if (!nube) return;
    try {
      if (!(await cola.current.vaciar())) return;
      const remotos = await traerCompletos();
      if (huerto) remotos.ajustes = {};
      ajustesEnviados.current = JSON.stringify(remotos.ajustes);
      setDatos(remotos);
    } catch (e) {
      console.warn('No se pudieron traer los datos de la nube: ' + e.message);
    }
  }

  const cargarDatos = useEffectEvent(async () => {
    try {
      let texto = await AsyncStorage.getItem(claveLocal);
      if (!texto && migrar && !huerto) {
        texto = await AsyncStorage.getItem(CLAVE_ANTIGUA);
        if (texto) await AsyncStorage.removeItem(CLAVE_ANTIGUA);
      }
      const locales = texto ? { ...vacio, ...JSON.parse(texto) } : null;
      setRechazos(await leerRechazos());
      if (locales) setDatos(locales);
      if (nube) {
        ajustesEnviados.current = JSON.stringify((locales && locales.ajustes) || {});
        try {
          await traerDeLaNube(locales);
        } catch (e) {
          if (huerto && e.estado === 403 && onSinAcceso) {
            setDatos(vacio);
            await olvidarHuerto(usuarioId, huerto.id);
            onSinAcceso();
          }
          console.warn('No se pudieron traer los datos de la nube: ' + e.message);
        }
      }
    } finally {
      setCargado(true);
    }
  });

  useEffect(() => {
    cargarDatos();
  }, [usuarioId, migrar, sufijo]);

  const subirAjustes = useEffectEvent((ajustes) => {
    if (!nube || huerto || ajustesEnviados.current === null) return;
    const cambios = cambiosDe(JSON.parse(ajustesEnviados.current), ajustes || {});
    if (!Object.keys(cambios).length) return;
    ajustesEnviados.current = JSON.stringify(ajustes || {});
    cola.current.enviar({ metodo: 'PUT', ruta: '/ajustes', cuerpo: ajustes || {}, cambios });
  });

  useEffect(() => {
    if (cargado) subirAjustes(datos.ajustes);
  }, [datos.ajustes, cargado]);

  const guardarCopia = useEffectEvent(() => {
    escribir(claveLocal, datos).catch((e) => console.warn('No se pudo guardar en el dispositivo: ' + e.message));
  });

  useEffect(() => {
    if (cargado) guardarCopia();
  }, [datos, cargado, claveLocal]);

  const regarAutomaticamente = useEffectEvent(() => {
    if (huerto) return;
    riegosAutomaticos(datos, fechaLocal()).forEach((r) => guardar('riegos', r));
  });

  useEffect(() => {
    if (cargado) regarAutomaticamente();
  }, [cargado, datos.parcelas]);

  function guardarAjustes(cambios) {
    setDatos((d) => ({ ...d, ajustes: { ...d.ajustes, ...cambios } }));
  }

  function guardarLluvias(nuevas) {
    setDatos((d) => {
      const antes = (d.ajustes && d.ajustes.lluvias) || {};
      const juntas = juntarLluvias(antes, nuevas, fechaLocal());
      if (JSON.stringify(juntas) === JSON.stringify(antes)) return d;
      return { ...d, ajustes: { ...d.ajustes, lluvias: juntas } };
    });
  }

  function reemplazar(nuevos) {
    if (huerto) return;
    if (nube) {
      const subir = { ...soloDatos({ ...vacio, ...nuevos }), ajustes: nuevos.ajustes || datos.ajustes || {} };
      ajustesEnviados.current = JSON.stringify(subir.ajustes);
      enviar('POST', '/importar', subir);
    }
    setDatos((d) => ({ ...vacio, ...nuevos, ajustes: nuevos.ajustes || d.ajustes }));
  }

  function guardar(tipo, item) {
    if (!puedeCambiar(huerto, tipo)) return;
    const completo = item.id ? item : { ...item, id: nuevoId() };
    setDatos((d) => {
      const lista = d[tipo];
      const existe = lista.some((x) => x.id === completo.id);
      const nueva = existe ? lista.map((x) => (x.id === completo.id ? completo : x)) : [...lista, completo];
      return { ...d, [tipo]: nueva };
    });
    enviar('PUT', '/' + tipo + '/' + completo.id, completo);
  }

  function borrar(tipo, id) {
    if (!puedeCambiar(huerto, tipo)) return;
    enviar('DELETE', '/' + tipo + '/' + id);
    const quedan = fotosEnUso(sinElemento(datos, tipo, id));
    const sobran = fotosEnUso(datos).filter((f) => !quedan.includes(f));
    sobran.forEach((f) => (huerto ? borrarFotoLocal(f).catch(() => {}) : quitarFoto(f)));
    setDatos((d) => sinElemento(d, tipo, id));
  }

  async function copiarFotos(item) {
    let reloj;
    const limite = new Promise((listo) => (reloj = setTimeout(() => listo(null), ESPERA_COPIA)));
    const ids = (item && item.fotos) || [];
    const leidas = await Promise.all(ids.map((id) => Promise.race([leerFoto(id), limite])));
    clearTimeout(reloj);
    return ids.map((id, i) => ({ id, datos: leidas[i] })).filter((f) => f.datos);
  }

  function recuperar(tipo, item, fotos = []) {
    fotos.forEach((f) => guardarYSubirFoto(f.id, f.datos));
    const vuelto = { ...item };
    delete vuelto.fotos;
    if (fotos.length) vuelto.fotos = fotos.map((f) => f.id);
    guardar(tipo, vuelto);
  }

  function subirFoto(datosFoto) {
    const id = nuevoId();
    guardarYSubirFoto(id, datosFoto);
    return id;
  }

  function quitarFoto(id) {
    if (!id) return;
    borrarFotoLocal(id).catch(() => {});
    enviar('DELETE', '/fotos/' + id, undefined, true);
  }

  async function leerFoto(id) {
    if (!id) return null;
    const local = await leerFotoLocal(id).catch(() => null);
    if (local || !nube) return local;
    for (const ruta of huerto ? [conHuerto('/fotos/' + id, huerto), '/fotos/' + id] : ['/fotos/' + id]) {
      try {
        const r = await nube.api('GET', ruta);
        if (r && r.datos) {
          guardarFotoLocal(id, r.datos);
          return r.datos;
        }
      } catch {
        continue;
      }
    }
    return null;
  }

  return (
    <DatosContext.Provider
      value={{
        datos,
        guardar,
        borrar,
        reemplazar,
        guardarAjustes,
        guardarLluvias,
        cargado,
        subirFoto,
        quitarFoto,
        leerFoto,
        copiarFotos,
        recuperar,
        rechazos,
        reintentarRechazos,
        descartarRechazos,
        huerto,
        puedeCambiar: (tipo) => puedeCambiar(huerto, tipo),
      }}
    >
      {children}
    </DatosContext.Provider>
  );
}

export function useDatos() {
  return useContext(DatosContext);
}
