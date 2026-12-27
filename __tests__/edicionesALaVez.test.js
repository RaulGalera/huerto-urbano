import { act, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosProvider, useDatos } from '../src/datos';
import { CuentaContext } from '../src/contextoCuenta';
import { conPendientes, mezclar, vacio } from '../src/modelo';
import { crearCola } from '../src/cola';
import { crearEnvios } from '../src/envios';
import { huellaDe } from '../src/huella';
import { huellaDe as huellaApi } from '../backend/src/huella';
import { ErrorNube } from '../src/nube';
import { crearApiReal } from './ayuda/apiReal';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

test('mezclar solo lleva lo que ha cambiado', () => {
  const antes = { id: 's1', cultivo: 'Ajo', cantidad: 5, notas: '' };
  const actual = { id: 's1', cultivo: 'Ajo', cantidad: 8, variedad: 'Morado' };
  expect(mezclar(actual, antes, { ...antes, notas: 'con paja' })).toEqual({ ...actual, notas: 'con paja' });
  expect(mezclar(actual, antes, { id: 's1', cultivo: 'Ajo' })).toEqual({
    id: 's1',
    cultivo: 'Ajo',
    variedad: 'Morado',
  });
  expect(mezclar(actual, { id: 's1', cultivo: 'Ajo', cantidad: 5 }, antes)).toEqual(actual);
});

test('mezclar junta las fotos de los dos', () => {
  const fotos = (actual, antes, ahora) => mezclar({ fotos: actual }, { fotos: antes }, { fotos: ahora }).fotos;
  expect(fotos(['a', 'b'], ['a'], ['a', 'c'])).toEqual(['a', 'b', 'c']);
  expect(fotos(['a', 'b'], ['a'], undefined)).toEqual(['b']);
  expect(fotos(['a'], ['a'], undefined)).toBeUndefined();
  expect(fotos(['a', 'b'], ['a', 'b'], ['b', 'a'])).toEqual(['b', 'a']);
  expect(fotos(['1', '2', '3', '4', '5', '6'], ['1'], ['1', '7'])).toHaveLength(6);
});

test('lo pendiente se enseña encima de lo que ha cambiado otra persona', () => {
  const remotos = { ...vacio, siembras: [{ id: 's1', cultivo: 'Ajo', cantidad: 8 }] };
  const op = {
    metodo: 'PUT',
    ruta: '/siembras/s1',
    antes: { id: 's1', cultivo: 'Ajo', cantidad: 5 },
    cuerpo: { id: 's1', cultivo: 'Ajo', cantidad: 5, notas: 'x' },
  };
  expect(conPendientes(remotos, [op]).siembras).toEqual([{ id: 's1', cultivo: 'Ajo', cantidad: 8, notas: 'x' }]);
});

test('dos cambios seguidos de lo mismo se juntan contando desde el primero', async () => {
  const cola = crearCola({
    nube: {},
    mandar: async () => {
      throw new Error('sin red');
    },
    leer: async () => [],
    guardar: async () => {},
  });
  await cola.enviar({ metodo: 'PUT', ruta: '/siembras/s1', antes: { n: 1 }, cuerpo: { n: 2 } });
  await cola.enviar({ metodo: 'PUT', ruta: '/siembras/s1', antes: { n: 2 }, cuerpo: { n: 3 } });
  await cola.enviar({ metodo: 'PUT', ruta: '/siembras/s2', cuerpo: { n: 1 } });
  await cola.enviar({ metodo: 'PUT', ruta: '/siembras/s2', antes: { n: 1 }, cuerpo: { n: 2 } });
  const [uno, dos] = cola.pendientes();
  expect([uno.antes, uno.cuerpo]).toEqual([{ n: 1 }, { n: 3 }]);
  expect([dos.antes, dos.cuerpo]).toEqual([undefined, { n: 2 }]);
});

test('al juntar dos cambios no se cuenta como mio lo que llego de otra persona', async () => {
  const cola = crearCola({
    nube: {},
    mandar: async () => {
      throw new Error('sin red');
    },
    leer: async () => [],
    guardar: async () => {},
  });
  const put = { metodo: 'PUT', ruta: '/siembras/s1' };
  await cola.enviar({ ...put, antes: { n: 1, notas: 'a' }, cuerpo: { n: 2, notas: 'a' } });
  await cola.enviar({ ...put, antes: { n: 2, notas: 'de luis' }, cuerpo: { n: 3, notas: 'de luis' } });
  const [op] = cola.pendientes();
  expect(mezclar({ n: 1, notas: 'la ultima de luis' }, op.antes, op.cuerpo)).toEqual({
    n: 3,
    notas: 'la ultima de luis',
  });
});

test('volver a poner lo de antes tambien se sube si el primer cambio ya habia llegado', async () => {
  let nube = { id: 's1', origen: 'plantel', cantidad: 1 };
  const cola = crearCola({
    nube: {},
    mandar: async (op) => {
      nube = mezclar(nube, op.antes, op.cuerpo);
      throw new Error('se corta al contestar');
    },
    leer: async () => [],
    guardar: async () => {},
  });
  const put = { metodo: 'PUT', ruta: '/siembras/s1' };
  const plantel = { ...nube };
  const semilla = { ...nube, origen: 'semilla' };
  await cola.enviar({ ...put, antes: plantel, cuerpo: semilla });
  expect(nube).toEqual(semilla);
  await cola.enviar({ ...put, antes: semilla, cuerpo: plantel });
  expect(nube).toEqual(plantel);
  await cola.enviar({ ...put, antes: plantel, cuerpo: { ...plantel, cantidad: 2 } });
  expect(nube).toEqual({ ...plantel, cantidad: 2 });
});

test('dos personas cambian la misma siembra sin red y no se pisan', async () => {
  const api = crearApiReal();
  const siembra = { id: 's1', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-11-01', cantidad: 5 };
  await api.pedir('ana', 'POST', '/temporadas', { id: 't1', nombre: 'Otoño', inicio: '2026-09-01' });
  await api.pedir('ana', 'POST', '/parcelas', { id: 'p1', nombre: 'Bancal' });
  await api.pedir('ana', 'POST', '/siembras', siembra);
  await api.compartir('ana', 'luis');
  const nubes = { ana: api.nubeDe('ana'), luis: api.nubeDe('luis') };
  const d = {};
  const Espia = ({ quien }) => {
    d[quien] = useDatos();
    return null;
  };
  await render(
    <>
      {['ana', 'luis'].map((quien) => (
        <CuentaContext.Provider key={quien} value={{ nube: nubes[quien], usuario: { usuario: quien } }}>
          <DatosProvider usuarioId={quien} huerto={quien === 'luis' ? { id: 'ana', nombre: 'Ana' } : null}>
            <Espia quien={quien} />
          </DatosProvider>
        </CuentaContext.Provider>
      ))}
    </>,
  );
  await waitFor(() => expect([d.ana.datos.siembras, d.luis.datos.siembras]).toEqual([[siembra], [siembra]]));

  nubes.ana.red.caida = true;
  nubes.luis.red.caida = true;
  await act(async () => d.ana.guardar('siembras', { ...siembra, cantidad: 9 }));
  await act(async () => d.luis.guardar('siembras', { ...siembra, notas: 'con paja' }));
  nubes.ana.red.caida = false;
  nubes.luis.red.caida = false;
  await act(async () => d.ana.sincronizar());
  await act(async () => d.luis.sincronizar());
  await act(async () => d.ana.sincronizar());

  const junta = { ...siembra, cantidad: 9, notas: 'con paja' };
  expect((await api.pedir('ana', 'GET', '/yo/datos')).siembras).toEqual([junta]);
  expect(d.ana.datos.siembras).toEqual([junta]);
  expect(d.luis.datos.siembras).toEqual([junta]);
});

describe('las dos personas envian en el mismo instante', () => {
  const siembra = { id: 's1', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-11-01', cantidad: 5 };

  async function anaCambiaLaCantidad(alLeer) {
    const api = crearApiReal();
    await api.pedir('ana', 'POST', '/temporadas', { id: 't1', nombre: 'Otoño', inicio: '2026-09-01' });
    await api.pedir('ana', 'POST', '/parcelas', { id: 'p1', nombre: 'Bancal' });
    await api.pedir('ana', 'POST', '/siembras', siembra);
    const rutas = [];
    const nube = {
      async api(metodo, ruta, cuerpo) {
        rutas.push(metodo + ' ' + ruta.split('?')[0]);
        const r = await api.pedir('ana', metodo, ruta, cuerpo);
        if (metodo === 'GET') await alLeer(api, rutas.length);
        return r;
      },
    };
    const almacen = { leerSinSubir: async () => ({}), guardarSinSubir: async () => {} };
    const { mandar } = crearEnvios({ nube, huerto: null, almacen, alMandar: async () => {} });
    await mandar({ metodo: 'PUT', ruta: '/siembras/s1', antes: siembra, cuerpo: { ...siembra, cantidad: 9 } });
    return { rutas, siembras: await api.pedir('ana', 'GET', '/siembras') };
  }

  test('vuelve a leer y junta los dos cambios', async () => {
    const { rutas, siembras } = await anaCambiaLaCantidad(async (api, n) => {
      if (n === 1) await api.pedir('ana', 'PUT', '/siembras/s1', { ...siembra, notas: 'con cañas 🌱' });
    });
    expect(siembras).toEqual([{ ...siembra, cantidad: 9, notas: 'con cañas 🌱' }]);
    expect(rutas).toEqual(['GET /siembras', 'PUT /siembras/s1', 'GET /siembras', 'PUT /siembras/s1']);
  });

  test('si no para de cambiar acaba guardandolo igualmente', async () => {
    const { rutas, siembras } = await anaCambiaLaCantidad((api, n) =>
      api.pedir('ana', 'PUT', '/siembras/s1', { ...siembra, notas: 'cambio ' + n }),
    );
    expect(siembras[0].cantidad).toBe(9);
    expect(rutas).toHaveLength(8);
  });
});

test('la app y la API sacan la misma huella', () => {
  const plano = { filas: 2, columnas: 2, celdas: { '1-0': 'Ajo', '0-1': 'Habas' } };
  const raro = { id: 'p1', nombre: 'Peñón 🌱 \ud800', metros: 2.5, fotos: ['b', 'a'], plano, auto: false };
  const otroOrden = Object.fromEntries(Object.entries(raro).reverse());
  expect(huellaDe(raro)).toBe(huellaApi(raro));
  expect(huellaDe(otroOrden)).toBe(huellaApi(raro));
  expect(huellaDe({ ...raro, metros: 3 })).not.toBe(huellaApi(raro));
});

test('editar no borra los campos que un servidor antiguo todavia no guarda', async () => {
  const sinVariedad = { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-01' };
  const servidor = { ...vacio, siembras: [sinVariedad] };
  const nube = {
    async api(metodo, ruta, cuerpo) {
      if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
      if (metodo === 'GET') return servidor.siembras;
      if ('variedad' in cuerpo) throw new ErrorNube('Campo no permitido: variedad', 400);
      servidor.siembras = [cuerpo];
      return cuerpo;
    },
  };
  await AsyncStorage.setItem('huerto_sin_subir_ana', JSON.stringify({ 'siembras/s1': { variedad: 'Raf' } }));
  let d;
  const Espia = () => {
    d = useDatos();
    return null;
  };
  await render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="ana">
        <Espia />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
  await waitFor(() => expect(d.datos.siembras[0].variedad).toBe('Raf'));
  await act(async () => d.guardar('siembras', { ...d.datos.siembras[0], notas: 'con caña' }));
  await act(async () => d.sincronizar());
  expect(servidor.siembras[0].notas).toBe('con caña');
  expect(d.datos.siembras[0]).toMatchObject({ variedad: 'Raf', notas: 'con caña' });
  expect(JSON.parse(await AsyncStorage.getItem('huerto_sin_subir_ana'))).toEqual({
    'siembras/s1': { variedad: 'Raf' },
  });
});

describe('un campo que el servidor todavia no conoce', () => {
  const s1 = { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-01' };

  async function abrir(conoceVariedad, alLeer) {
    const servidor = { ...vacio, siembras: [s1] };
    const escritos = [];
    const nube = {
      async api(metodo, ruta, cuerpo) {
        if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
        if (metodo === 'GET') return alLeer(servidor);
        if ('variedad' in cuerpo && !conoceVariedad) throw new ErrorNube('Campo no permitido: variedad', 400);
        servidor.siembras = [cuerpo];
        escritos.push(cuerpo);
        return cuerpo;
      },
    };
    await AsyncStorage.setItem('huerto_sin_subir_ana', JSON.stringify({ 'siembras/s1': { variedad: 'Raf' } }));
    let d;
    const Espia = () => {
      d = useDatos();
      return null;
    };
    await render(
      <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
        <DatosProvider usuarioId="ana">
          <Espia />
        </DatosProvider>
      </CuentaContext.Provider>,
    );
    await waitFor(() => expect(d.cargado).toBe(true));
    return { servidor, escritos, datos: () => d.datos };
  }

  test('al completarlo no pisa lo que otra persona ha cambiado mientras', async () => {
    const { servidor } = await abrir(true, (s) => {
      s.siembras = [{ ...s1, notas: 'de luis' }];
      return s.siembras;
    });
    expect(servidor.siembras).toEqual([{ ...s1, notas: 'de luis', variedad: 'Raf' }]);
  });

  test('si sigue sin conocerlo no vuelve a escribir la siembra', async () => {
    const { escritos, datos } = await abrir(false, (s) => s.siembras);
    expect(escritos).toEqual([]);
    expect(datos().siembras).toEqual([{ ...s1, variedad: 'Raf' }]);
  });
});
