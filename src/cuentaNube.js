import { CONTRASENA_FLOJA, contrasenaFloja, contrasenaValida } from './contrasena';
import { borrarDatosLocales } from './limpiar';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaContext } from './contextoCuenta';
import { tieneDatos } from './modelo';
import { hayPrueba, llevarPrueba, useInvitado } from './invitado';
import { pareceCodigo } from './seguro';
import { VERSION_LEGAL } from './legal';
import { crearNube } from './nube';
import { pedirTokensGoogle } from './google';
import { crearAlmacenSesion } from './sesion';
import { actualizarPrecios, configInicial, VERSION_PRECIOS } from './precios';

const CLAVE_SESION = 'huerto_nube_sesion';
const CLAVE_PERFIL = 'huerto_nube_perfil';
const CLAVE_CONFIG = 'huerto_nube_config';

const CREADA_SIN_ABRIR = 'Tu cuenta ya está creada, pero no se ha podido abrir. Entra con tu usuario y tu contraseña.';

const almacenSesion = crearAlmacenSesion(CLAVE_SESION);

export const nubeApp = crearNube({
  leerSesion: async () => {
    const texto = await almacenSesion.leer();
    return texto ? JSON.parse(texto) : null;
  },
  guardarSesion: (sesion) => almacenSesion.guardar(sesion ? JSON.stringify(sesion) : null),
});

export function mezclarConfig(guardada) {
  const precios = { ...(guardada.precios || configInicial.precios) };
  const viejos = guardada.versionPrecios !== VERSION_PRECIOS;
  return {
    ...configInicial,
    ...guardada,
    precios: viejos ? actualizarPrecios(precios) : precios,
    versionPrecios: VERSION_PRECIOS,
  };
}

export function validarRegistro(nombre, usuario, contrasena, acepta) {
  if (!nombre.trim() || !usuario.trim() || !contrasena) return 'Rellena todos los campos';
  if (pareceCodigo(nombre)) return 'El nombre no puede llevar código ni símbolos como < > { }';
  if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(usuario.trim()))
    return 'El usuario debe tener de 3 a 20 letras o números, sin espacios';
  if (!contrasenaValida(contrasena)) return 'La contraseña debe tener al menos 10 caracteres y un número';
  if (contrasenaFloja(contrasena, usuario)) return CONTRASENA_FLOJA;
  if (!acepta.edad) return 'Tienes que tener 14 años o más para registrarte';
  if (!acepta.privacidad) return 'Tienes que aceptar la política de privacidad y las condiciones de uso';
  return null;
}

async function leerJson(clave) {
  const texto = await AsyncStorage.getItem(clave);
  return texto ? JSON.parse(texto) : null;
}

export function CuentaNubeProvider({ children, nube = nubeApp }) {
  const invitado = useInvitado();
  const [conCuenta, setUsuario] = useState(null);
  const usuario = conCuenta || invitado.usuario;
  const [lista, setLista] = useState([]);
  const [config, setConfig] = useState(configInicial);
  const [cargado, setCargado] = useState(false);
  const cambio = useRef(0);

  function ponerPerfil(perfil) {
    cambio.current++;
    setUsuario(perfil);
    if (perfil) AsyncStorage.setItem(CLAVE_PERFIL, JSON.stringify(perfil));
    else AsyncStorage.removeItem(CLAVE_PERFIL);
  }

  async function pasarPrueba(perfil) {
    if (!(await hayPrueba()) || tieneDatos(await nube.api('GET', '/yo/datos'))) return perfil;
    const preferencias = invitado.preferencias();
    if (!(await llevarPrueba(perfil.id))) return perfil;
    invitado.olvidar();
    return nube.api('PATCH', '/yo', preferencias).catch(() => ({ ...perfil, ...preferencias }));
  }

  async function cargarPerfil(conPrueba) {
    const antes = cambio.current;
    try {
      const perfil = await nube.api('GET', '/yo');
      const listo = conPrueba ? await pasarPrueba(perfil).catch(() => perfil) : perfil;
      if (antes === cambio.current) ponerPerfil(listo);
      return null;
    } catch (e) {
      if (antes !== cambio.current) return null;
      if (e.estado === 401) {
        ponerPerfil(null);
        await nube.salir();
        return e;
      }
      const guardado = await leerJson(CLAVE_PERFIL);
      if (!guardado) return e;
      if (antes === cambio.current) setUsuario(guardado);
      return null;
    }
  }

  async function ponerConfigGuardada() {
    const guardada = await leerJson(CLAVE_CONFIG);
    if (guardada) setConfig(mezclarConfig(guardada));
  }

  async function cargarConfig() {
    try {
      const remota = await nube.api('GET', '/config');
      setConfig(mezclarConfig(remota));
      AsyncStorage.setItem(CLAVE_CONFIG, JSON.stringify(remota));
    } catch {
      await ponerConfigGuardada();
    }
  }

  async function cargar(conPrueba) {
    const [error] = await Promise.all([cargarPerfil(conPrueba), cargarConfig()]);
    return error;
  }

  async function abrir(conPrueba, mensaje) {
    const error = await cargar(conPrueba);
    if (!error) return;
    await nube.salir();
    throw mensaje ? new Error(mensaje) : error;
  }

  const iniciar = useEffectEvent(async () => {
    try {
      if (!(await nube.haySesion())) return;
      const guardado = await leerJson(CLAVE_PERFIL).catch(() => null);
      if (guardado) {
        await ponerConfigGuardada().catch(() => {});
        setUsuario(guardado);
        setCargado(true);
      }
      await cargar();
    } finally {
      setCargado(true);
    }
  });

  useEffect(() => {
    iniciar();
  }, []);

  const esAdmin = usuario ? usuario.rol === 'admin' : false;
  const idUsuario = usuario ? usuario.id : null;

  const cargarLista = useEffectEvent(() => {
    nube
      .api('GET', '/usuarios')
      .then(setLista)
      .catch(() => {});
  });

  useEffect(() => {
    if (esAdmin) cargarLista();
  }, [esAdmin, idUsuario]);

  async function intentar(fn) {
    try {
      await fn();
      return null;
    } catch (e) {
      return e.message;
    }
  }

  function entrar(nombreUsuario, contrasena) {
    return intentar(async () => {
      await nube.entrar(nombreUsuario, contrasena);
      await abrir();
    });
  }

  function entrarConGoogle(pedirTokens = pedirTokensGoogle, acepta = {}) {
    return intentar(async () => {
      let tokens;
      try {
        tokens = await pedirTokens();
      } catch {
        throw new Error('No se ha podido entrar con Google');
      }
      if (!tokens) return;
      await nube.entrarConTokens(tokens);
      await abrir(acepta.prueba);
    });
  }

  function aceptarCondiciones(acepta) {
    if (!acepta.edad) return Promise.resolve('Tienes que tener 14 años o más para registrarte');
    if (!acepta.privacidad)
      return Promise.resolve('Tienes que aceptar la política de privacidad y las condiciones de uso');
    const legal = { version: VERSION_LEGAL, fecha: new Date().toISOString() };
    return intentar(async () => ponerPerfil(await nube.api('PATCH', '/yo', { legal })));
  }

  function registrar(nombre, nombreUsuario, contrasena, idioma = 'es', acepta = {}) {
    const error = validarRegistro(nombre, nombreUsuario, contrasena, acepta);
    if (error) return Promise.resolve(error);
    return intentar(async () => {
      await nube.registrar(nombreUsuario, contrasena, nombre);
      const ahora = new Date().toISOString();
      try {
        await nube.api('PATCH', '/yo', {
          nombre: nombre.trim(),
          idioma,
          legal: { version: VERSION_LEGAL, fecha: ahora },
        });
      } catch (e) {
        console.warn('La cuenta se ha creado, pero falta guardar el perfil: ' + e.message);
      }
      await abrir(acepta.prueba, CREADA_SIN_ABRIR);
    });
  }

  async function salir() {
    if (!conCuenta) return invitado.salir();
    ponerPerfil(null);
    setLista([]);
    await nube.salir();
  }

  function cambiarPerfil(cambios) {
    if (!conCuenta) return Promise.resolve(invitado.cambiar(cambios));
    cambio.current++;
    setUsuario((u) => (u ? { ...u, ...cambios } : u));
    return intentar(async () => ponerPerfil(await nube.api('PATCH', '/yo', cambios)));
  }

  function cambiarNombre(id, nombre) {
    if (!nombre.trim()) return Promise.resolve('Rellena todos los campos');
    if (pareceCodigo(nombre)) return Promise.resolve('El nombre no puede llevar código ni símbolos como < > { }');
    return cambiarPerfil({ nombre: nombre.trim() });
  }

  function cambiarContrasena(id, actual, nueva) {
    if (!contrasenaValida(nueva))
      return Promise.resolve('La contraseña nueva debe tener al menos 10 caracteres y un número');
    if (contrasenaFloja(nueva, usuario.usuario)) return Promise.resolve(CONTRASENA_FLOJA);
    return intentar(() => nube.cambiarContrasena(actual, nueva, usuario.usuario));
  }

  function borrarMiCuenta(contrasena) {
    if (!conCuenta) return invitado.borrar();
    return intentar(async () => {
      if (usuario.proveedor !== 'google') await nube.comprobar(usuario.usuario, contrasena);
      await nube.api('DELETE', '/yo');
      await salir();
      await borrarDatosLocales(usuario.id, usuario.foto);
    });
  }

  function cambiarRol(id, rol) {
    return intentar(async () => {
      const cambiado = await nube.api('PATCH', '/usuarios/' + id, { rol });
      setLista((l) => l.map((x) => (x.id === id ? cambiado : x)));
    });
  }

  function borrarUsuario(id) {
    if (usuario && id === usuario.id) return Promise.resolve('No puedes borrar tu propio usuario');
    return intentar(async () => {
      await nube.api('DELETE', '/usuarios/' + id);
      setLista((l) => l.filter((x) => x.id !== id));
    });
  }

  function guardarConfig(nueva) {
    setConfig(nueva);
    const { precioAgua, impuestos, precios, versionPrecios } = nueva;
    return intentar(async () => {
      const guardada = await nube.api('PUT', '/config', { precioAgua, impuestos, precios, versionPrecios });
      AsyncStorage.setItem(CLAVE_CONFIG, JSON.stringify(guardada));
    });
  }

  const usuarios = esAdmin && lista.length ? lista : usuario ? [usuario] : [];

  return (
    <CuentaContext.Provider
      value={{
        nube: usuario && usuario.invitado ? null : nube,
        usuarios,
        usuario,
        esAdmin,
        config,
        cargado: cargado && invitado.cargado,
        probar: invitado.probar,
        pedirCuenta: invitado.pedirCuenta,
        quiereRegistro: invitado.quiereRegistro,
        registroVisto: invitado.registroVisto,
        entrar,
        entrarConGoogle,
        aceptarCondiciones,
        registrar,
        salir,
        cambiarContrasena,
        cambiarNombre,
        cambiarIdioma: (id, idioma) => cambiarPerfil({ idioma }),
        cambiarTema: (id, tema) => cambiarPerfil({ tema }),
        cambiarTexto: (id, texto) => cambiarPerfil({ texto }),
        cambiarModo: (id, modo) => cambiarPerfil({ modo }),
        cambiarFoto: (id, foto) => cambiarPerfil({ foto }),
        cambiarAvisos: (id, avisos) => cambiarPerfil({ avisos }),
        marcarBienvenida: () => cambiarPerfil({ bienvenida: true }),
        borrarMiCuenta,
        cambiarRol,
        borrarUsuario,
        guardarConfig,
      }}
    >
      {children}
    </CuentaContext.Provider>
  );
}
