import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, sinElemento, useDatos, vacio } from '../src/datos';
import { CuentaContext } from '../src/contextoCuenta';
import { ErrorNube } from '../src/nube';
import { elegirFoto, fotosEnUso, prepararFotos, vaciarCopiasDeFotos } from '../src/fotos';
import { borrarDatosLocales } from '../src/limpiar';
import { NotificacionProvider } from '../src/componentes/Notificacion';
import AvisoRechazos from '../src/componentes/AvisoRechazos';
import CampoFotos from '../src/componentes/CampoFotos';
import Cosechas from '../src/pantallas/Cosechas';
import Siembras from '../src/pantallas/Siembras';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/fotos', () => ({ ...jest.requireActual('../src/fotos'), elegirFoto: jest.fn() }));
jest.mock('../src/confirmar', () => ({ confirmar: (_, si) => si() }));

const JPEG = 'data:image/jpeg;base64,/9j/AAAA';
const base = {
  ...vacio,
  temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2020-01-01' }],
  parcelas: [{ id: 'p1', nombre: 'Bancal', fotos: ['fp'] }],
  siembras: [{ id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20', fotos: ['fs'] }],
  cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2026-07-20', kilos: 2, destino: 'consumo', fotos: ['fc'] }],
};

function crearNube(servidor, { antiguo = false } = {}) {
  const nube = {
    antiguo,
    llamadas: [],
    fotos: { fp: JPEG, fs: JPEG, fc: JPEG },
    async api(metodo, ruta, cuerpo) {
      nube.llamadas.push(metodo + ' ' + ruta);
      const [, tipo, id] = ruta.split('?')[0].split('/');
      if (tipo === 'yo') return JSON.parse(JSON.stringify(servidor));
      if (tipo === 'fotos') {
        if (metodo === 'PUT') nube.fotos[id] = cuerpo.datos;
        if (metodo === 'DELETE') delete nube.fotos[id];
        if (metodo === 'GET' && !nube.fotos[id]) throw new ErrorNube('Esa foto no existe', 404);
        return { datos: nube.fotos[id] };
      }
      if (metodo === 'PUT' && Array.isArray(servidor[tipo])) {
        if (nube.antiguo && tipo !== 'parcelas' && 'fotos' in cuerpo)
          throw new ErrorNube('Campo no permitido: fotos', 400);
        servidor[tipo] = [...servidor[tipo].filter((x) => x.id !== id), cuerpo];
      }
      if (metodo === 'DELETE') servidor[tipo] = servidor[tipo].filter((x) => x.id !== id);
      return cuerpo;
    },
  };
  return nube;
}

let contexto;
function Dentro({ children }) {
  contexto = useDatos();
  return contexto.cargado ? (
    <>
      <AvisoRechazos />
      {children}
      <Text testID="listo">si</Text>
    </>
  ) : null;
}

async function abrir(nube, pantalla, huerto) {
  await render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <NotificacionProvider>
        <DatosProvider usuarioId="u1" huerto={huerto}>
          <Dentro>{pantalla}</Dentro>
        </DatosProvider>
      </NotificacionProvider>
    </CuentaContext.Provider>,
  );
  await screen.findByTestId('listo');
}

const copia = () => JSON.parse(JSON.stringify(base));

beforeEach(async () => {
  await vaciarCopiasDeFotos();
  await AsyncStorage.clear();
  elegirFoto.mockResolvedValue(JPEG);
});

test('cuenta las fotos de todo el huerto y sabe cuales sobran al borrar', () => {
  expect(fotosEnUso(base)).toEqual(['fp', 'fs', 'fc']);
  expect(fotosEnUso(sinElemento(base, 'temporadas', 't1'))).toEqual(['fp']);
  expect(fotosEnUso(sinElemento(base, 'siembras', 's1'))).toEqual(['fp']);
  expect(fotosEnUso(sinElemento(base, 'parcelas', 'p1'))).toEqual([]);
});

test('prepararFotos sube las nuevas y quita las que ya no estan', () => {
  const subirFoto = jest.fn(() => 'nueva');
  const quitarFoto = jest.fn();
  const item = prepararFotos(
    { id: 'a', fotos: ['f2', { nueva: true, datos: JPEG }] },
    { fotos: ['f1', 'f2'] },
    { subirFoto, quitarFoto },
  );
  expect(item).toEqual({ id: 'a', fotos: ['f2', 'nueva'] });
  expect(quitarFoto.mock.calls.map((c) => c[0])).toEqual(['f1']);
  expect(prepararFotos({ id: 'a', fotos: [] }, null, { subirFoto, quitarFoto })).toEqual({ id: 'a' });
});

test('se anade una foto a una cosecha y se sube antes que la cosecha', async () => {
  const servidor = copia();
  const nube = crearNube(servidor);
  await abrir(nube, <Cosechas />);
  expect(screen.getByText('1 foto')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(/^Tomate - 2,0 kg/));
  await fireEvent.press(screen.getByText('Añadir foto'));
  await screen.findByLabelText('Foto 2 de 2');
  nube.llamadas.length = 0;
  await fireEvent.press(screen.getByText('Guardar'));
  await waitFor(() => expect(servidor.cosechas[0].fotos).toHaveLength(2));
  const id = servidor.cosechas[0].fotos[1];
  expect(nube.llamadas.filter((l) => l.startsWith('PUT'))).toEqual(['PUT /fotos/' + id, 'PUT /cosechas/c1']);
  expect(await screen.findByText('2 fotos')).toBeTruthy();
});

test('una foto se puede ver en grande', async () => {
  await abrir(crearNube(copia()), <Siembras />);
  await fireEvent.press(screen.getByLabelText(/^Tomate/));
  await fireEvent.press(screen.getByLabelText('Ver en grande: Foto 1 de 1'));
  expect(await screen.findByLabelText('Fotos de la siembra. Foto en grande')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Ver en grande: Foto 1 de 1'));
  expect(screen.queryByLabelText('Fotos de la siembra. Foto en grande')).toBeNull();
});

test('al deshacer el borrado de una cosecha vuelven sus fotos', async () => {
  const servidor = copia();
  const nube = crearNube(servidor);
  await abrir(nube, <Cosechas />);
  await fireEvent.press(screen.getByLabelText(/^Tomate - 2,0 kg/));
  await fireEvent.press(screen.getByText('Borrar'));
  await waitFor(() => expect(servidor.cosechas).toEqual([]));
  await waitFor(() => expect(nube.fotos.fc).toBeUndefined());
  await fireEvent.press(await screen.findByText('Deshacer'));
  await waitFor(() => expect(servidor.cosechas).toEqual(base.cosechas));
  expect(nube.fotos.fc).toBe(JPEG);
});

test('quien entra en un huerto ajeno ve las fotos pero no las cambia', async () => {
  const servidor = copia();
  servidor.siembras.push({ ...base.siembras[0], id: 's2', cultivo: 'Lechuga', fotos: undefined });
  const nube = crearNube(servidor);
  await abrir(nube, <Siembras />, { id: 'ana', nombre: 'Ana' });
  await fireEvent.press(screen.getByLabelText(/^Tomate/));
  expect(screen.getByLabelText('Foto 1 de 1')).toBeTruthy();
  expect(screen.queryByText('Añadir foto')).toBeNull();
  expect(screen.queryByLabelText('Quitar Foto 1 de 1')).toBeNull();
  await fireEvent.press(screen.getByText('Cancelar'));
  await fireEvent.press(screen.getByLabelText(/^Lechuga/));
  expect(screen.queryByText('Fotos de la siembra')).toBeNull();
  await act(async () => contexto.borrar('siembras', 's1'));
  expect(nube.llamadas.filter((l) => l.startsWith('DELETE'))).toEqual(['DELETE /siembras/s1?huerto=ana']);
});

test('con el servidor antiguo las fotos no se pierden y se enlazan al actualizarlo', async () => {
  const servidor = copia();
  servidor.siembras[0].fotos = undefined;
  servidor.cosechas = [];
  const nube = crearNube(servidor, { antiguo: true });
  await abrir(nube, null);
  await act(async () => contexto.guardar('siembras', { ...base.siembras[0], fotos: ['fs'] }));
  await waitFor(() => expect(nube.llamadas.filter((l) => l === 'PUT /siembras/s1')).toHaveLength(2));
  expect(screen.queryByText(/no se ha podido guardar/)).toBeNull();
  expect(servidor.siembras[0].fotos).toBeUndefined();
  await screen.unmount();
  await abrir(nube, null);
  await waitFor(() => expect(contexto.datos.siembras[0].fotos).toEqual(['fs']));
  await screen.unmount();
  nube.antiguo = false;
  await abrir(nube, null);
  await waitFor(() => expect(servidor.siembras[0].fotos).toEqual(['fs']));
});

test('sin sitio en el dispositivo se quitan las copias de fotos y no se pierde el cambio', async () => {
  const servidor = copia();
  const nube = crearNube(servidor);
  await abrir(nube, null);
  await AsyncStorage.setItem('huerto_foto_fp', JPEG);
  const guardar = AsyncStorage.setItem;
  AsyncStorage.setItem = jest.fn(async (clave, texto) => {
    if (await AsyncStorage.getItem('huerto_foto_fp')) throw new Error('lleno');
    return guardar(clave, texto);
  });
  await act(async () => contexto.guardar('parcelas', { id: 'p2', nombre: 'Nueva' }));
  await waitFor(() => expect(servidor.parcelas).toHaveLength(2)).finally(() => (AsyncStorage.setItem = guardar));
  expect(await AsyncStorage.getItem('huerto_foto_fp')).toBeNull();
});

test('al borrar la cuenta se quitan las fotos de siembras y cosechas', async () => {
  await AsyncStorage.setItem('huerto_datos_u1', JSON.stringify(base));
  for (const id of ['fp', 'fs', 'fc', 'otra']) await AsyncStorage.setItem('huerto_foto_' + id, JPEG);
  await AsyncStorage.setItem('huerto_sin_subir_u1', '{}');
  await borrarDatosLocales('u1');
  expect(await AsyncStorage.getAllKeys()).toEqual(['huerto_foto_otra']);
});

test('con la cuenta llena de fotos no deja elegir mas', async () => {
  const servidor = copia();
  servidor.parcelas = Array.from({ length: 17 }, (_, i) => ({
    id: 'p' + i,
    nombre: 'Bancal ' + i,
    fotos: Array.from({ length: 6 }, (__, j) => 'x' + i + '_' + j),
  }));
  await abrir(crearNube(servidor), <CampoFotos valor={[]} etiqueta="Fotos" onCambio={() => {}} />);
  expect(screen.getByText(/máximo de fotos de tu cuenta/)).toBeTruthy();
  expect(screen.queryByText('Añadir foto')).toBeNull();
});
