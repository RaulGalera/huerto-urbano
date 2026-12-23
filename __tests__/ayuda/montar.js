import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaLocalProvider, useCuenta } from '../../src/cuenta';
import { DatosProvider, useDatos } from '../../src/datos';
import { claveDatos } from '../../src/copiaLocal';
import { crearClave } from '../../src/claves';

export const ID = 'u1';

function Espia({ hijo }) {
  const { datos, cargado } = useDatos();
  if (!cargado) return null;
  return (
    <>
      {hijo}
      <Text testID="espia">{JSON.stringify(datos)}</Text>
    </>
  );
}

function Puerta({ hijo }) {
  const { cargado, usuario } = useCuenta();
  if (!cargado || !usuario) return null;
  return (
    <DatosProvider usuarioId={usuario.id}>
      <Espia hijo={hijo} />
    </DatosProvider>
  );
}

export function leer() {
  return JSON.parse(screen.getByTestId('espia').props.children);
}

export async function montar(hijo, datos, usuario = {}) {
  const admin = { id: ID, usuario: 'admin', nombre: 'Admin', rol: 'admin', ...crearClave('admin123'), ...usuario };
  await AsyncStorage.setItem('huerto_usuarios', JSON.stringify([admin]));
  await AsyncStorage.setItem('huerto_sesion', ID);
  await AsyncStorage.setItem(claveDatos(ID), JSON.stringify(datos));
  await render(
    <CuentaLocalProvider>
      <Puerta hijo={hijo} />
    </CuentaLocalProvider>,
  );
}
