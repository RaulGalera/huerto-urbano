import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ID_INVITADO } from './contextoCuenta';
import { claveDatos, leerDatos } from './copiaLocal';
import { tieneDatos } from './modelo';
import { borrarDatosLocales } from './limpiar';

const CLAVE = 'huerto_invitado';
const PREFERENCIAS = ['modo', 'tema', 'texto', 'bienvenida'];

async function leerPerfil() {
  try {
    return JSON.parse((await AsyncStorage.getItem(CLAVE)) || 'null');
  } catch {
    return null;
  }
}

export async function hayPrueba() {
  return tieneDatos(await leerDatos(ID_INVITADO));
}

export async function llevarPrueba(usuarioId) {
  if (!(await hayPrueba())) return false;
  await AsyncStorage.setItem(claveDatos(usuarioId), await AsyncStorage.getItem(claveDatos(ID_INVITADO)));
  await AsyncStorage.removeItem(claveDatos(ID_INVITADO));
  return true;
}

export function useInvitado() {
  const [perfil, setPerfil] = useState(null);
  const [cargado, setCargado] = useState(false);
  const [quiereRegistro, setQuiereRegistro] = useState(false);

  useEffect(() => {
    leerPerfil()
      .then(setPerfil)
      .finally(() => setCargado(true));
  }, []);

  function guardar(nuevo) {
    setPerfil(nuevo);
    if (nuevo) AsyncStorage.setItem(CLAVE, JSON.stringify(nuevo));
    else AsyncStorage.removeItem(CLAVE);
  }

  function cambiar(cambios) {
    guardar({ ...perfil, ...cambios });
    return null;
  }

  return {
    cargado,
    usuario: perfil && perfil.activo ? perfil : null,
    quiereRegistro,
    cambiar,
    probar(idioma) {
      guardar({
        ...perfil,
        id: ID_INVITADO,
        usuario: '',
        nombre: '',
        rol: 'usuario',
        invitado: true,
        idioma,
        activo: true,
      });
    },
    salir() {
      cambiar({ activo: false });
    },
    pedirCuenta() {
      setQuiereRegistro(true);
      cambiar({ activo: false });
    },
    registroVisto() {
      setQuiereRegistro(false);
    },
    preferencias() {
      return Object.fromEntries(
        PREFERENCIAS.filter((c) => perfil && perfil[c] !== undefined).map((c) => [c, perfil[c]]),
      );
    },
    olvidar() {
      guardar(null);
    },
    async borrar() {
      guardar(null);
      await borrarDatosLocales(ID_INVITADO);
      return null;
    },
  };
}
