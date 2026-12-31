import { Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CuentaContext } from '../src/contextoCuenta';
import { DatosProvider, useDatos } from '../src/datos';
import { mandarCompatible } from '../src/compatibilidad';
import { puedeCambiar } from '../src/compartir';
import { ErrorNube } from '../src/nube';
import {
  epocaDe,
  estadoSemilla,
  gastar,
  ordenarSemillas,
  sirve,
  sobresPara,
  sobreUnico,
  textoEpoca,
} from '../src/semillas';
import { sugerirVariedades } from '../src/variedades';
import { zonaDe } from '../src/clima';
import { fechaLocal } from '../src/util';
import Mas from '../src/pantallas/Mas';
import Semillas from '../src/pantallas/Semillas';
import Siembras from '../src/pantallas/Siembras';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());

const zona = zonaDe({});
const raf = { id: 'a', cultivo: 'Tomate', variedad: 'Raf', cantidad: 30, caducidad: '2099-01-01' };
const datosCon = (semillas) => ({
  temporadas: [{ id: 't1', nombre: 'Primavera', inicio: '2026-01-01' }],
  parcelas: [{ id: 'p1', nombre: 'Bancal' }],
  siembras: [],
  semillas,
});

test('el estado dice si se puede sembrar, si caduca o si no quedan', () => {
  const [mes] = epocaDe(raf, '2026-04-15', zona).meses;
  const dentro = '2026-' + String(mes).padStart(2, '0') + '-20';
  expect(estadoSemilla(raf, '2026-11-15', zona)).toBeNull();
  expect(textoEpoca(raf, '2026-11-15', zona)).toBe('');
  expect(['sembrar', null]).toContain(estadoSemilla(raf, dentro, zona));
  expect(estadoSemilla(raf, '2026-05-10', zona)).toBe('sembrar');
  expect(textoEpoca(raf, '2026-05-10', zona)).toMatch(/^Se puede sembrar hasta el/);
  expect(estadoSemilla({ ...raf, caducidad: '2026-06-01' }, '2026-05-10', zona)).toBe('pronto');
  expect(estadoSemilla({ ...raf, caducidad: '2026-05-10' }, '2026-05-10', zona)).toBe('pronto');
  expect(estadoSemilla({ ...raf, caducidad: '2026-05-09' }, '2026-05-10', zona)).toBe('caducada');
  expect(estadoSemilla({ ...raf, cantidad: 0 }, '2026-05-10', zona)).toBe('agotada');
  expect(estadoSemilla({ id: 'x', cultivo: 'Cosa rara', cantidad: '' }, '2026-05-10', zona)).toBeNull();
  expect(sirve({ ...raf, cantidad: '' }, '2026-05-10')).toBe(true);
});

test('primero las que corren prisa y al final las que no sirven', () => {
  const lista = [
    { ...raf, id: 'agotada', cantidad: 0 },
    { ...raf, id: 'caducada', caducidad: '2026-01-01' },
    { ...raf, id: 'ahora' },
    { ...raf, id: 'pronto', caducidad: '2026-06-01' },
  ];
  expect(ordenarSemillas(lista, '2026-05-10', zona).map((s) => s.id)).toEqual([
    'pronto',
    'ahora',
    'caducada',
    'agotada',
  ]);
});

test('al sembrar se descuentan sin bajar de cero', () => {
  expect(gastar(raf, { cantidad: 10 }).cantidad).toBe(20);
  expect(gastar(raf, { cantidad: 50 }).cantidad).toBe(0);
  expect(gastar(raf, { cantidad: '' })).toBeNull();
  expect(gastar({ ...raf, cantidad: '' }, { cantidad: 5 })).toBeNull();
});

test('las variedades de tus semillas salen al sembrar', () => {
  const r = sugerirVariedades([{ cultivo: 'Tomate', variedad: 'Cherry', fecha: '2026-04-01' }], 'tomates', [raf]);
  expect(r.opciones.map((o) => o.texto)).toEqual(['Raf', 'Cherry']);
});

test('se apuntan unas semillas y se puede ir a sembrarlas', async () => {
  const onIr = jest.fn();
  await montar(<Semillas onIr={onIr} />, datosCon([]));
  await fireEvent.press(await screen.findByText('Nuevas semillas'));
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Tomate');
  await fireEvent.changeText(screen.getByLabelText('Variedad'), 'Raf');
  await fireEvent.changeText(screen.getByLabelText('Semillas que quedan (más o menos)'), '30');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().semillas).toEqual([expect.objectContaining({ cultivo: 'Tomate', variedad: 'Raf', cantidad: 30 })]);
  await fireEvent.press(screen.getByLabelText('Sembrar Tomate Raf'));
  expect(onIr).toHaveBeenCalledWith('siembras', true, {
    semillaId: leer().semillas[0].id,
    valores: { cultivo: 'Tomate', variedad: 'Raf' },
  });
});

test('las caducadas no llevan el boton de sembrar', async () => {
  await montar(<Semillas onIr={() => {}} />, datosCon([{ ...raf, caducidad: '2020-01-01' }]));
  expect(await screen.findByText('Caducada')).toBeTruthy();
  expect(screen.queryByLabelText('Sembrar Tomate Raf')).toBeNull();
});

test('la siembra sale rellena, descuenta y no guarda datos de mas', async () => {
  const inicial = { semillaId: 'a', valores: { cultivo: 'Tomate', variedad: 'Raf' } };
  await montar(<Siembras abrirNuevo inicial={inicial} />, datosCon([raf]));
  expect((await screen.findByLabelText('Variedad')).props.value).toBe('Raf');
  await fireEvent.changeText(screen.getByLabelText('Plantas o semillas'), '12');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().semillas[0].cantidad).toBe(18);
  expect(leer().siembras[0]).toMatchObject({ cultivo: 'Tomate', variedad: 'Raf', fecha: fechaLocal() });
  expect(leer().siembras[0].semillaId).toBeUndefined();
  await fireEvent.press(screen.getByText('Nueva siembra'));
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Tomate');
  await fireEvent.changeText(screen.getByLabelText('Plantas o semillas'), '5');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().siembras).toHaveLength(2);
  expect(leer().semillas[0].cantidad).toBe(13);
});

test('en modo sencillo solo salen si ya hay semillas', async () => {
  await montar(<Mas onIr={() => {}} />, datosCon([]), { modo: 'sencillo' });
  expect(await screen.findByText('Plagas y tratamientos')).toBeTruthy();
  expect(screen.queryByText('Mis semillas')).toBeNull();
  await screen.unmount();
  await montar(<Mas onIr={() => {}} />, datosCon([raf]), { modo: 'sencillo' });
  expect(await screen.findByText('Mis semillas')).toBeTruthy();
  await screen.unmount();
  await montar(<Mas onIr={() => {}} />, datosCon([]), { modo: 'completo' });
  expect(await screen.findByText('Mis semillas')).toBeTruthy();
});

test('en un huerto compartido no se tocan', () => {
  expect(puedeCambiar({ id: 'ana' }, 'semillas')).toBe(false);
  expect(puedeCambiar(null, 'semillas')).toBe(true);
});

function crearNube(nueva = false) {
  const servidor = { temporadas: [], parcelas: [{ id: 'p1', nombre: 'Bancal' }], siembras: [], ajustes: {} };
  return {
    servidor,
    nueva,
    async api(metodo, ruta, cuerpo) {
      if (ruta === '/yo/datos') return JSON.parse(JSON.stringify(servidor));
      const [, tipo, id] = ruta.split('/');
      if (tipo === 'importar') {
        if (!this.nueva && 'semillas' in cuerpo) throw new ErrorNube('Lista no permitida: semillas', 400);
        return Object.assign(servidor, cuerpo);
      }
      if (tipo === 'semillas' && !this.nueva) throw new ErrorNube('Ruta no encontrada', 404);
      const lista = (servidor[tipo] || []).filter((x) => x.id !== id);
      servidor[tipo] = metodo === 'PUT' ? [...lista, cuerpo] : lista;
      return cuerpo;
    },
  };
}

let acciones;
function Lista() {
  const d = useDatos();
  acciones = d;
  return <Text>{d.cargado ? 'semillas: ' + d.datos.semillas.map((s) => s.variedad).join(',') : '...'}</Text>;
}

const abrir = (nube) =>
  render(
    <CuentaContext.Provider value={{ nube, usuario: { usuario: 'ana' } }}>
      <DatosProvider usuarioId="u1">
        <Lista />
      </DatosProvider>
    </CuentaContext.Provider>,
  );
const sinSubir = async () => JSON.parse((await AsyncStorage.getItem('huerto_sin_subir_u1')) || '{}');

test('sin redesplegar el backend se guardan en el dispositivo y luego se suben solas', async () => {
  const nube = crearNube();
  await abrir(nube);
  await screen.findByText('semillas:');
  await act(async () => acciones.guardar('semillas', raf));
  await act(async () => acciones.guardar('semillas', { ...raf, id: 'b', variedad: 'Cherry' }));
  await waitFor(async () => expect(Object.keys(await sinSubir())).toEqual(['semillas/a', 'semillas/b']));
  expect(acciones.rechazos || []).toEqual([]);
  await screen.unmount();
  await abrir(nube);
  expect(await screen.findByText('semillas: Raf,Cherry')).toBeTruthy();
  await act(async () => acciones.borrar('semillas', 'b'));
  await waitFor(async () => expect(Object.keys(await sinSubir())).toEqual(['semillas/a']));
  await screen.unmount();
  nube.nueva = true;
  await abrir(nube);
  expect(await screen.findByText('semillas: Raf')).toBeTruthy();
  await waitFor(() => expect(nube.servidor.semillas).toEqual([raf]));
  await waitFor(async () => expect(await sinSubir()).toEqual({}));
});

test('importar a un backend antiguo manda lo demas y aparta las semillas', async () => {
  const nube = crearNube();
  const cuerpo = { parcelas: [{ id: 'p2', nombre: 'Otra' }], semillas: [raf] };
  expect(await mandarCompatible(nube, { metodo: 'POST', ruta: '/importar', cuerpo })).toEqual({ 'semillas/a': raf });
  expect(nube.servidor.parcelas[0].id).toBe('p2');
  nube.nueva = true;
  expect(await mandarCompatible(nube, { metodo: 'POST', ruta: '/importar', cuerpo })).toEqual({ 'semillas/a': null });
});

test('un 404 de otra ruta sigue siendo un error', async () => {
  const nube = {
    api: async () => {
      throw new ErrorNube('Ruta no encontrada', 404);
    },
  };
  await expect(mandarCompatible(nube, { metodo: 'PUT', ruta: '/riegos/r1', cuerpo: {} })).rejects.toThrow('Ruta');
});

const cherry = { id: 'b', cultivo: 'tomates', variedad: 'Cherry', cantidad: 8 };

test('solo cuentan los sobres de ese cultivo que se pueden usar', () => {
  const lista = [
    raf,
    cherry,
    { id: 'c', cultivo: 'Lechuga', cantidad: 5 },
    { ...raf, id: 'd', cantidad: 0 },
    { ...raf, id: 'e', cantidad: '' },
    { ...raf, id: 'f', caducidad: '2026-01-01' },
  ];
  const ids = (siembra) => sobresPara(lista, siembra, '2026-05-10').map((s) => s.id);
  expect(ids({ cultivo: 'Tomate' })).toEqual(['a', 'b']);
  expect(ids({ cultivo: 'Tomate', variedad: ' cherry ' })).toEqual(['b']);
  expect(ids({ cultivo: 'Tomate', variedad: 'Rosa' })).toEqual([]);
  expect(ids({ cultivo: '' })).toEqual([]);
  expect(sobreUnico(lista, { cultivo: 'Tomate' }, '2026-05-10')).toBe('');
  expect(sobreUnico(lista, { cultivo: 'Lechuga' }, '2026-05-10')).toBe('c');
});

test('al venir del calendario usa el único sobre que hay', async () => {
  await montar(<Siembras abrirNuevo inicial={{ valores: { cultivo: 'Tomate' } }} />, datosCon([raf]));
  expect(await screen.findByText('Tomate Raf (quedan 30)')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Plantas o semillas'), '4');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().semillas[0].cantidad).toBe(26);
});

test('con varios sobres se elige cuál, y al poner la variedad sale solo', async () => {
  await montar(<Siembras abrirNuevo />, datosCon([raf, cherry]));
  await fireEvent.changeText(await screen.findByLabelText('Cultivo'), 'Tomate');
  expect(screen.getByText('De ninguna')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Variedad'), 'Cherry');
  expect(screen.getByText('tomates Cherry (quedan 8)')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Plantas o semillas'), '3');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(leer().semillas.map((s) => s.cantidad)).toEqual([30, 5]);
});

test('sin sobres de ese cultivo no se pregunta', async () => {
  await montar(<Siembras abrirNuevo inicial={{ valores: { cultivo: 'Ajo' } }} />, datosCon([raf]));
  expect(await screen.findByText('Guardar')).toBeTruthy();
  expect(screen.queryByText('¿De qué semillas tuyas?')).toBeNull();
});
