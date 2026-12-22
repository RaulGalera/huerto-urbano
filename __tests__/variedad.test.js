import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { CuentaContext } from '../src/contextoCuenta';
import { completar, juntarGuardados, mandarCompatible } from '../src/compatibilidad';
import { ErrorNube } from '../src/nube';
import { nombreSiembra } from '../src/util';
import { sugerirVariedades } from '../src/variedades';
import AvisoRechazos from '../src/componentes/AvisoRechazos';
import Siembras from '../src/pantallas/Siembras';
import { leer, montar } from './ayuda/montar';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const siembra = { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20' };

function crearNube(servidor, permitidos = []) {
  const revisar = (tipo, x) => {
    ['variedad'].forEach((campo) => {
      if (tipo === 'siembras' && campo in x && !permitidos.includes(campo))
        throw new ErrorNube('Campo no permitido: ' + campo, 400);
    });
  };
  return {
    permitidos,
    llamadas: [],
    async api(metodo, ruta, cuerpo) {
      this.llamadas.push(metodo + ' ' + ruta);
      if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
      const [, tipo, id] = ruta.split('/');
      if (tipo === 'importar') {
        cuerpo.siembras.forEach((x) => revisar('siembras', x));
        return Object.assign(servidor, cuerpo);
      }
      if (metodo === 'PUT' && Array.isArray(servidor[tipo])) {
        revisar(tipo, cuerpo);
        servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
      }
      if (metodo === 'DELETE') servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
      return cuerpo;
    },
  };
}

function servidorCon(siembras) {
  return {
    temporadas: [{ id: 't1', nombre: 'Primavera', inicio: '2026-03-01' }],
    parcelas: [{ id: 'p1', nombre: 'Bancal' }],
    siembras,
    riegos: [],
    cosechas: [],
    plagas: [],
    ajustes: {},
  };
}

let acciones;
function Datos() {
  const { datos, guardar, borrar, cargado } = useDatos();
  acciones = { guardar, borrar };
  if (!cargado) return null;
  return (
    <>
      <AvisoRechazos />
      <Text testID="siembras">{datos.siembras.map(nombreSiembra).join(', ')}</Text>
    </>
  );
}

function conNube(nube) {
  return render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Datos />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
}

const sinSubir = async () => JSON.parse((await AsyncStorage.getItem('huerto_sin_subir_u1')) || '{}');

test('el nombre junta cultivo y variedad sin repetirse', () => {
  expect(nombreSiembra(siembra)).toBe('Tomate');
  expect(nombreSiembra({ ...siembra, variedad: ' Raf ' })).toBe('Tomate Raf');
  expect(nombreSiembra({ ...siembra, variedad: 'tomate raf' })).toBe('tomate raf');
});

test('propone las variedades que ya se han usado de ese cultivo', () => {
  const lista = [
    { ...siembra, variedad: 'Raf' },
    { ...siembra, fecha: '2026-05-01', cultivo: 'tomates', variedad: 'Cherry' },
    { ...siembra, fecha: '2025-05-01', variedad: 'raf' },
    { ...siembra, cultivo: 'Lechuga', variedad: 'Romana' },
  ];
  expect(sugerirVariedades(lista, 'Tomate').opciones.map((o) => o.texto)).toEqual(['Cherry', 'Raf']);
  expect(sugerirVariedades(lista, '').opciones).toEqual([]);
});

test('en el formulario se escribe la variedad o se elige una ya usada', async () => {
  await montar(<Siembras />, {
    ...servidorCon([{ ...siembra, variedad: 'Raf' }]),
    temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2020-01-01' }],
  });
  expect(await screen.findByText('Tomate Raf')).toBeTruthy();
  await fireEvent.press(screen.getByText('Nueva siembra'));
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Tomate');
  await fireEvent.press(within(screen.getByLabelText('Variedades que ya has sembrado')).getByText('Raf'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras[1]).toMatchObject({ cultivo: 'Tomate', variedad: 'Raf' });
});

test('si el servidor no conoce el campo se manda sin el y se apunta', async () => {
  const servidor = servidorCon([]);
  const nube = crearNube(servidor);
  const op = { metodo: 'PUT', ruta: '/siembras/s1?huerto=x', cuerpo: { ...siembra, variedad: 'Raf' } };
  expect(await mandarCompatible(nube, op)).toEqual({ 'siembras/s1': { variedad: 'Raf' } });
  expect(await mandarCompatible(nube, { ...op, cuerpo: { ...siembra, variedad: '' } })).toEqual({
    'siembras/s1': null,
  });
  nube.permitidos.push('variedad');
  expect(await mandarCompatible(nube, op)).toEqual({ 'siembras/s1': null });
});

test('los demas errores siguen saliendo', async () => {
  const nube = {
    api: async () => {
      throw new ErrorNube('Campo no permitido: otro', 400);
    },
  };
  await expect(mandarCompatible(nube, { metodo: 'PUT', ruta: '/siembras/s1', cuerpo: siembra })).rejects.toThrow(
    'otro',
  );
  await expect(mandarCompatible(nube, { metodo: 'PUT', ruta: '/parcelas/p1', cuerpo: { otro: 1 } })).rejects.toThrow(
    'otro',
  );
});

test('completar rellena lo que falta y olvida lo borrado o ya guardado', () => {
  const remotos = { siembras: [siembra, { ...siembra, id: 's2', variedad: 'Pera' }] };
  const r = completar(remotos, {
    'siembras/s1': { variedad: 'Raf' },
    'siembras/s2': { variedad: 'Vieja' },
    'siembras/s3': { variedad: 'Borrada' },
  });
  expect(r.datos.siembras.map((s) => s.variedad)).toEqual(['Raf', 'Pera']);
  expect(r.quedan).toEqual({ 'siembras/s1': { variedad: 'Raf' } });
  expect(r.pendientes).toEqual([{ metodo: 'PUT', ruta: '/siembras/s1', cuerpo: { ...siembra, variedad: 'Raf' } }]);
  expect(juntarGuardados({ a: { x: 1 }, b: { x: 2 } }, { a: null })).toEqual({ b: { x: 2 } });
});

test('con el servidor antiguo no se pierde la variedad y se sube sola al actualizarlo', async () => {
  const servidor = servidorCon([]);
  const nube = crearNube(servidor);
  await conNube(nube);
  await screen.findByTestId('siembras');
  await act(async () => {
    acciones.guardar('siembras', { ...siembra, variedad: 'Raf' });
    acciones.guardar('siembras', { ...siembra, id: 's2', cultivo: 'Lechuga', variedad: 'Romana' });
  });
  await waitFor(() => expect(servidor.siembras).toHaveLength(2));
  expect(servidor.siembras[0].variedad).toBeUndefined();
  expect(screen.queryByText(/no se ha podido guardar/)).toBeNull();

  await screen.unmount();
  nube.llamadas.length = 0;
  await conNube(nube);
  await waitFor(() => expect(screen.getByTestId('siembras')).toHaveTextContent('Tomate Raf, Lechuga Romana'));
  expect(nube.llamadas.filter((l) => l.startsWith('PUT /siembras'))).toHaveLength(2);
  expect(Object.keys(await sinSubir())).toHaveLength(2);

  await screen.unmount();
  nube.permitidos.push('variedad');
  await conNube(nube);
  await waitFor(() => expect(servidor.siembras.map((s) => s.variedad).sort()).toEqual(['Raf', 'Romana']));
  await waitFor(async () => expect(await sinSubir()).toEqual({}));
});

test('la primera subida de los datos del movil tambien vale con el servidor antiguo', async () => {
  const servidor = { ...servidorCon([]), temporadas: [], parcelas: [] };
  await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify(servidorCon([{ ...siembra, variedad: 'Raf' }])));
  await conNube(crearNube(servidor));
  await waitFor(() => expect(servidor.siembras).toEqual([siembra]));
  expect(await screen.findByText('Tomate Raf')).toBeTruthy();
  expect(await sinSubir()).toEqual({ 'siembras/s1': { variedad: 'Raf' } });
});
