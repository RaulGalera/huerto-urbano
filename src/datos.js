import { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import { fechaLocal, nuevoId } from './util';
import { fotosEnUso } from './fotos';
import { useFotosHuerto } from './useFotosHuerto';
import { juntarLluvias } from './tiempo';
import { CuentaContext } from './contextoCuenta';
import { riegosAutomaticos } from './riego';
import { olvidarHuerto } from './limpiar';
import { completar } from './compatibilidad';
import { conHuerto, puedeCambiar } from './compartir';
import { crearCola, esPasajero } from './cola';
import { crearEnvios } from './envios';
import { crearAlmacenHuerto } from './almacenHuerto';
import { datosLocalesDe, llevarCopiaAntigua } from './copiaLocal';
import {
  cambiosDe,
  conPendientes,
  conRechazados,
  deUnoEnUno,
  sinElemento,
  sinResueltos,
  soloDatos,
  sonDatos,
  tieneDatos,
  vacio,
} from './modelo';
import { alCambiarEnOtra } from './otraPestana';
import { alVolver, esperaDe, REFRESCO } from './reconectar';

const DatosContext = createContext(null);
const CADA_MINUTO = 60000;
const CONECTADO = { estado: 'bien', faltan: 0, intento: 0 };

function estadoDe(error) {
  return error.estado === 401 ? 'caducada' : 'sin-red';
}

export { nuevoId };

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
  const envios = useRef(null);
  const ultimos = useRef(vacio);
  const enCurso = useRef(null);
  const ultimaVez = useRef(0);
  const [alDia, setAlDia] = useState(false);
  const [dia, setDia] = useState(hoy);
  const [sinSitio, setSinSitio] = useState(false);
  const [conexion, setConexion] = useState(CONECTADO);
  const ajustesEnviados = useRef(null);
  const [ilegible, setIlegible] = useState(false);
  const almacen = crearAlmacenHuerto({
    usuarioId,
    huerto,
    conNube: Boolean(nube),
    fotosPorSubir: () => (cola.current ? cola.current.pendientes().flatMap((op) => op.foto || []) : []),
  });
  const { claveDatos } = almacen;
  const fotos = useFotosHuerto({ nube, huerto, cola });

  function anotar(faltan, error) {
    setConexion((c) => {
      if (error) return { estado: estadoDe(error), faltan, intento: c.intento + 1 };
      if (error === null || c.estado === 'bien') return CONECTADO;
      return { ...c, faltan };
    });
  }

  async function guardarRechazos(lista) {
    setRechazos(lista);
    await almacen.guardarRechazos(lista);
  }

  async function quitarResueltos(op) {
    const apartados = await almacen.leerRechazos();
    const quedan = sinResueltos(apartados, op);
    if (quedan.length !== apartados.length) await guardarRechazos(quedan);
  }

  async function traerCompletos(grabacion) {
    const respuesta = await nube.api('GET', conHuerto('/yo/datos', huerto));
    if (!sonDatos(respuesta)) throw new Error('la respuesta no trae un huerto');
    const remotos = soloDatos(respuesta);
    const vacia = !tieneDatos(remotos) && Object.keys(remotos.ajustes).length === 0;
    const {
      datos: completos,
      quedan,
      pendientes,
    } = completar(conPendientes(remotos, grabacion.ver()), await almacen.leerSinSubir());
    await almacen.guardarSinSubir(quedan);
    const [primero, ...resto] = pendientes;
    if (primero) {
      await cola.current.enviar({ ...primero, ruta: conHuerto(primero.ruta, huerto) });
      const [, tipo, id] = primero.ruta.split('/');
      if (!(await almacen.leerSinSubir())[tipo + '/' + id])
        resto.forEach((op) => enviar(op.metodo, op.ruta, op.cuerpo, op.antes));
    }
    return { completos, vacia };
  }

  if (nube && !cola.current) {
    envios.current = crearEnvios({
      nube,
      huerto,
      almacen,
      fotoGuardada: fotos.guardada,
      alMandar: quitarResueltos,
    });
    const { mandar, sinLaFoto } = envios.current;
    cola.current = crearCola({
      nube,
      mandar,
      paraGuardar: sinLaFoto,
      alCambiar: anotar,
      leer: almacen.leerPendientes,
      guardar: almacen.guardarPendientes,
      rechazar: async (op, e) => {
        if (huerto && e.estado === 403) sincronizar();
        await guardarRechazos([...(await almacen.leerRechazos()), { ...(await sinLaFoto(op)), motivo: e.message }]);
      },
    });
  }

  function enviar(metodo, ruta, cuerpo, antes) {
    if (!cola.current) return;
    cola.current.enviar({ metodo, ruta: conHuerto(ruta, huerto), cuerpo, antes, siFalta: undefined });
  }

  function recibir(remotos, grabacion) {
    const nuevos = conPendientes(remotos, grabacion.ver());
    if (huerto) nuevos.ajustes = {};
    ajustesEnviados.current = JSON.stringify(nuevos.ajustes);
    setDatos((d) => (JSON.stringify(d) === JSON.stringify(nuevos) ? d : nuevos));
  }

  async function importar(subir) {
    try {
      await envios.current.mandar({ metodo: 'POST', ruta: '/importar', cuerpo: subir });
    } catch (e) {
      if (esPasajero(e)) throw e;
      cola.current.enviarVarios(deUnoEnUno(subir));
    }
  }

  async function descargar(grabacion) {
    const { completos, vacia } = await traerCompletos(grabacion);
    const locales = ultimos.current;
    const paraSubir = !vacia || huerto || tieneDatos(locales) ? locales : await datosLocalesDe(nombreUsuario);
    const yaSubido = await almacen.estaAlDia();
    if (vacia && !huerto && !yaSubido && tieneDatos(paraSubir)) {
      const subir = soloDatos(paraSubir);
      await importar(subir);
      recibir({ ...vacio, ...subir }, grabacion);
      await fotos.subirLocales(subir);
      return;
    }
    const apartados = await almacen.leerRechazos();
    recibir(conRechazados(completos, apartados), grabacion);
  }

  async function traerDeLaNube() {
    if (!(await cola.current.vaciar())) return false;
    const grabacion = cola.current.grabar();
    try {
      await descargar(grabacion);
    } finally {
      grabacion.cerrar();
    }
    return true;
  }

  async function intentarSincronizar() {
    try {
      if (!(await traerDeLaNube())) return;
      if (cola.current.pendientes().length === 0) anotar(0, null);
      await almacen.marcarAlDia();
      ultimaVez.current = Date.now();
    } catch (e) {
      if (huerto && e.estado === 403 && onSinAcceso) {
        setDatos(vacio);
        await olvidarHuerto(usuarioId, huerto.id);
        onSinAcceso();
        return;
      }
      if (esPasajero(e)) anotar(cola.current.pendientes().length, e);
      console.warn('No se pudieron traer los datos de la nube: ' + e.message);
    }
  }

  function sincronizar() {
    if (!enCurso.current) {
      enCurso.current = intentarSincronizar().finally(() => {
        enCurso.current = null;
      });
    }
    return enCurso.current;
  }

  async function reintentarRechazos() {
    const lista = await almacen.leerRechazos();
    cola.current.enviarVarios(lista.map(({ motivo: _, ...op }) => op));
    await guardarRechazos([]);
  }

  async function descartarRechazos() {
    await guardarRechazos([]);
    if (!nube) return;
    await enCurso.current;
    await sincronizar();
  }

  async function leerLocales() {
    setIlegible(false);
    try {
      if (migrar && !huerto && !(await almacen.hayDatos())) await llevarCopiaAntigua(claveDatos);
      const guardados = await almacen.leerDatos();
      return guardados && { ...vacio, ...guardados };
    } catch (e) {
      setIlegible(!nube);
      console.warn('No se pudieron leer los datos del dispositivo: ' + e.message);
      return null;
    }
  }

  const cargarDatos = useEffectEvent(async () => {
    try {
      const locales = await leerLocales();
      setRechazos(await almacen.leerRechazos());
      if (locales) {
        ultimos.current = locales;
        setDatos(locales);
      }
      if (nube) {
        ajustesEnviados.current = JSON.stringify((locales && locales.ajustes) || {});
        if (locales && (await almacen.estaAlDia())) setCargado(true);
        await sincronizar();
      }
    } finally {
      setAlDia(true);
      setCargado(true);
    }
  });

  useEffect(() => {
    cargarDatos();
  }, [claveDatos, migrar]);

  useEffect(() => {
    ultimos.current = datos;
  }, [datos]);

  const volver = useEffectEvent(() => {
    setDia(hoy());
    if (!nube || !alDia) return;
    if (conexion.estado !== 'bien' || Date.now() - ultimaVez.current > REFRESCO) sincronizar();
  });

  useEffect(() => alVolver(() => volver()), []);

  useEffect(() => {
    const reloj = setInterval(() => setDia(hoy()), CADA_MINUTO);
    return () => clearInterval(reloj);
  }, []);

  useEffect(() => {
    if (conexion.estado !== 'sin-red') return undefined;
    const reloj = setTimeout(() => volver(), esperaDe(conexion.intento));
    return () => clearTimeout(reloj);
  }, [conexion.estado, conexion.intento]);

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
    if (ilegible) return;
    almacen
      .guardarDatos(datos)
      .then(() => setSinSitio(false))
      .catch((e) => {
        setSinSitio(true);
        console.warn('No se pudo guardar en el dispositivo: ' + e.message);
      });
  });

  useEffect(() => {
    if (cargado) guardarCopia();
  }, [datos, cargado, claveDatos]);

  const traerDeOtraPestana = useEffectEvent((texto) => {
    if (nube || !cargado) return;
    try {
      const nuevos = { ...vacio, ...JSON.parse(texto) };
      setDatos((d) => (JSON.stringify(d) === JSON.stringify(nuevos) ? d : nuevos));
    } catch {
      return;
    }
  });

  useEffect(() => alCambiarEnOtra(claveDatos, (texto) => traerDeOtraPestana(texto)), [claveDatos]);

  const regarAutomaticamente = useEffectEvent(() => {
    if (huerto) return;
    const nuevos = riegosAutomaticos(datos, fechaLocal());
    if (!nuevos.length) return;
    setDatos((d) => ({ ...d, riegos: [...d.riegos, ...nuevos.filter((n) => !d.riegos.some((r) => r.id === n.id))] }));
    if (!cola.current) return;
    nuevos.forEach((r) => cola.current.enviar({ metodo: 'PUT', ruta: '/riegos/' + r.id, cuerpo: r, siFalta: true }));
  });

  useEffect(() => {
    if (alDia) regarAutomaticamente();
  }, [alDia, datos.parcelas, dia]);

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
    const antes = ultimos.current[tipo].find((x) => x.id === completo.id);
    setDatos((d) => {
      const lista = d[tipo];
      const existe = lista.some((x) => x.id === completo.id);
      const nueva = existe ? lista.map((x) => (x.id === completo.id ? completo : x)) : [...lista, completo];
      return { ...d, [tipo]: nueva };
    });
    enviar('PUT', '/' + tipo + '/' + completo.id, completo, antes);
  }

  function borrar(tipo, id) {
    if (!puedeCambiar(huerto, tipo)) return;
    enviar('DELETE', '/' + tipo + '/' + id);
    const quedan = fotosEnUso(sinElemento(datos, tipo, id));
    fotos.quitarVarias(fotosEnUso(datos).filter((f) => !quedan.includes(f)));
    setDatos((d) => sinElemento(d, tipo, id));
  }

  function recuperar(tipo, item, copiadas = []) {
    copiadas.forEach((f) => fotos.guardarYSubir(f.id, f.datos));
    const vuelto = { ...item };
    delete vuelto.fotos;
    if (copiadas.length) vuelto.fotos = copiadas.map((f) => f.id);
    guardar(tipo, vuelto);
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
        subirFoto: fotos.subir,
        quitarFoto: fotos.quitar,
        leerFoto: fotos.leer,
        copiarFotos: fotos.copiar,
        recuperar,
        rechazos,
        reintentarRechazos,
        descartarRechazos,
        conexion,
        sinSitio: sinSitio || fotos.sinSitio,
        ilegible,
        sincronizar,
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
