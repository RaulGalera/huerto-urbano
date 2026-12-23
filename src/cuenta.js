import { CONTRASENA_FLOJA, contrasenaFloja, contrasenaValida } from './contrasena';
import { borrarDatosLocales } from './limpiar';
import { useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { comprobarClave, crearClave, esAntigua } from './claves';
import { pareceCodigo } from './seguro';
import { VERSION_LEGAL } from './legal';
import { actualizarPrecios, configInicial, VERSION_PRECIOS } from './precios';
import { CuentaContext, ID_INVITADO } from './contextoCuenta';
import { llevarPrueba, useInvitado } from './invitado';
import { CuentaNubeProvider } from './cuentaNube';
import { hayNube } from './nube';

const CLAVE_USUARIOS = 'huerto_usuarios';
const CLAVE_SESION = 'huerto_sesion';
const CLAVE_CONFIG = 'huerto_config';

export const ADMIN_INICIAL = { usuario: 'admin', contrasena: 'admin123' };

function idNuevo() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function CuentaProvider({ children }) {
  if (hayNube()) return <CuentaNubeProvider>{children}</CuentaNubeProvider>;
  return <CuentaLocalProvider>{children}</CuentaLocalProvider>;
}

export function CuentaLocalProvider({ children }) {
  const invitado = useInvitado();
  const [usuarios, setUsuarios] = useState([]);
  const [sesion, setSesion] = useState(null);
  const [config, setConfig] = useState(configInicial);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [u, s, c] = await Promise.all([
          AsyncStorage.getItem(CLAVE_USUARIOS),
          AsyncStorage.getItem(CLAVE_SESION),
          AsyncStorage.getItem(CLAVE_CONFIG),
        ]);
        let lista = u ? JSON.parse(u) : [];
        if (lista.length === 0) {
          lista = [
            {
              id: idNuevo(),
              usuario: ADMIN_INICIAL.usuario,
              nombre: 'Administrador',
              ...crearClave(ADMIN_INICIAL.contrasena),
              rol: 'admin',
              creado: new Date().toISOString(),
            },
          ];
          await AsyncStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
        }
        setUsuarios(lista);
        if (s && lista.some((x) => x.id === s)) setSesion(s);
        if (c) {
          const guardada = JSON.parse(c);
          const precios = { ...(guardada.precios || configInicial.precios) };
          const viejos = guardada.versionPrecios !== VERSION_PRECIOS;
          setConfig({
            ...configInicial,
            ...guardada,
            precios: viejos ? actualizarPrecios(precios) : precios,
            versionPrecios: VERSION_PRECIOS,
          });
        }
      } finally {
        setCargado(true);
      }
    })();
  }, []);

  function guardarUsuarios(lista) {
    setUsuarios(lista);
    AsyncStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
  }

  function cambiarDe(id, cambios) {
    if (id === ID_INVITADO) invitado.cambiar(cambios);
    else guardarUsuarios(usuarios.map((x) => (x.id === id ? { ...x, ...cambios } : x)));
  }

  function entrar(usuario, contrasena) {
    const u = usuarios.find((x) => x.usuario.toLowerCase() === usuario.trim().toLowerCase());
    if (!u || !comprobarClave(u, contrasena)) return 'Usuario o contraseña incorrectos';
    if (esAntigua(u)) guardarUsuarios(usuarios.map((x) => (x.id === u.id ? { ...x, ...crearClave(contrasena) } : x)));
    setSesion(u.id);
    AsyncStorage.setItem(CLAVE_SESION, u.id);
    return null;
  }

  function registrar(nombre, usuario, contrasena, idioma = 'es', acepta = {}) {
    const limpio = usuario.trim();
    if (!nombre.trim() || !limpio || !contrasena) return 'Rellena todos los campos';
    if (pareceCodigo(nombre)) return 'El nombre no puede llevar código ni símbolos como < > { }';
    if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(limpio)) return 'El usuario debe tener de 3 a 20 letras o números, sin espacios';
    if (!contrasenaValida(contrasena)) return 'La contraseña debe tener al menos 10 caracteres y un número';
    if (contrasenaFloja(contrasena, limpio)) return CONTRASENA_FLOJA;
    if (usuarios.some((x) => x.usuario.toLowerCase() === limpio.toLowerCase())) return 'Ese usuario ya existe';
    if (!acepta.edad) return 'Tienes que tener 14 años o más para registrarte';
    if (!acepta.privacidad) return 'Tienes que aceptar la política de privacidad y las condiciones de uso';
    const ahora = new Date().toISOString();
    const nuevo = {
      id: idNuevo(),
      usuario: limpio,
      nombre: nombre.trim(),
      ...crearClave(contrasena),
      rol: 'usuario',
      idioma,
      creado: ahora,
      legal: { version: VERSION_LEGAL, fecha: ahora },
    };
    function empezar(perfil) {
      guardarUsuarios([...usuarios, perfil]);
      setSesion(perfil.id);
      AsyncStorage.setItem(CLAVE_SESION, perfil.id);
      return null;
    }
    if (!acepta.prueba) return empezar(nuevo);
    return llevarPrueba(nuevo.id).then((llevada) => {
      if (!llevada) return empezar(nuevo);
      invitado.olvidar();
      return empezar({ ...nuevo, ...invitado.preferencias() });
    });
  }

  function aceptarCondiciones(acepta) {
    if (!acepta.edad) return 'Tienes que tener 14 años o más para registrarte';
    if (!acepta.privacidad) return 'Tienes que aceptar la política de privacidad y las condiciones de uso';
    const legal = { version: VERSION_LEGAL, fecha: new Date().toISOString() };
    guardarUsuarios(usuarios.map((x) => (x.id === sesion ? { ...x, legal } : x)));
    return null;
  }

  function salir() {
    if (!sesion) return invitado.salir();
    setSesion(null);
    AsyncStorage.removeItem(CLAVE_SESION);
  }

  function cambiarContrasena(id, actual, nueva) {
    const u = usuarios.find((x) => x.id === id);
    if (!u || !comprobarClave(u, actual)) return 'La contraseña actual no es correcta';
    if (!contrasenaValida(nueva)) return 'La contraseña nueva debe tener al menos 10 caracteres y un número';
    if (contrasenaFloja(nueva, u.usuario)) return CONTRASENA_FLOJA;
    guardarUsuarios(usuarios.map((x) => (x.id === id ? { ...x, ...crearClave(nueva) } : x)));
    return null;
  }

  function cambiarNombre(id, nombre) {
    if (!nombre.trim()) return 'Rellena todos los campos';
    if (pareceCodigo(nombre)) return 'El nombre no puede llevar código ni símbolos como < > { }';
    guardarUsuarios(usuarios.map((x) => (x.id === id ? { ...x, nombre: nombre.trim() } : x)));
    return null;
  }

  function borrarMiCuenta(contrasena) {
    if (!sesion) return invitado.borrar();
    const u = usuarios.find((x) => x.id === sesion);
    if (!u || !comprobarClave(u, contrasena)) return 'La contraseña actual no es correcta';
    const admins = usuarios.filter((x) => x.rol === 'admin');
    if (u.rol === 'admin' && admins.length === 1 && usuarios.length > 1)
      return 'Tiene que quedar al menos un administrador';
    const resto = usuarios.filter((x) => x.id !== u.id);
    borrarDatosLocales(u.id, u.foto);
    if (resto.length === 0) {
      setUsuarios([]);
      AsyncStorage.removeItem(CLAVE_USUARIOS);
    } else {
      guardarUsuarios(resto);
    }
    salir();
    return null;
  }

  function cambiarTema(id, tema) {
    cambiarDe(id, { tema });
  }

  function cambiarTexto(id, texto) {
    cambiarDe(id, { texto });
  }

  function cambiarModo(id, modo) {
    cambiarDe(id, { modo });
  }

  function cambiarFoto(id, foto) {
    cambiarDe(id, { foto });
  }

  function cambiarAvisos(id, avisos) {
    cambiarDe(id, { avisos });
  }

  function marcarBienvenida(id) {
    cambiarDe(id, { bienvenida: true });
  }

  function cambiarIdioma(id, idioma) {
    cambiarDe(id, { idioma });
  }

  function cambiarRol(id, rol) {
    const admins = usuarios.filter((x) => x.rol === 'admin');
    if (rol !== 'admin' && admins.length === 1 && admins[0].id === id)
      return 'Tiene que quedar al menos un administrador';
    guardarUsuarios(usuarios.map((x) => (x.id === id ? { ...x, rol } : x)));
    return null;
  }

  function borrarUsuario(id) {
    if (id === sesion) return 'No puedes borrar tu propio usuario';
    const u = usuarios.find((x) => x.id === id);
    guardarUsuarios(usuarios.filter((x) => x.id !== id));
    borrarDatosLocales(id, u && u.foto);
    return null;
  }

  function guardarConfig(nueva) {
    setConfig(nueva);
    AsyncStorage.setItem(CLAVE_CONFIG, JSON.stringify(nueva));
  }

  const usuario = usuarios.find((x) => x.id === sesion) || invitado.usuario;

  return (
    <CuentaContext.Provider
      value={{
        nube: null,
        usuarios,
        usuario,
        esAdmin: usuario ? usuario.rol === 'admin' : false,
        config,
        cargado: cargado && invitado.cargado,
        probar: invitado.probar,
        pedirCuenta: invitado.pedirCuenta,
        quiereRegistro: invitado.quiereRegistro,
        registroVisto: invitado.registroVisto,
        entrar,
        registrar,
        aceptarCondiciones,
        salir,
        cambiarContrasena,
        cambiarNombre,
        cambiarIdioma,
        cambiarTema,
        cambiarTexto,
        cambiarModo,
        cambiarFoto,
        cambiarAvisos,
        marcarBienvenida,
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

export function useCuenta() {
  return useContext(CuentaContext);
}
