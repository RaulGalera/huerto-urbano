import { fireEvent, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { consejosSiembra } from '../src/consejos';
import { dondeSembrar } from '../src/dondeSembrar';
import { ponerIdioma } from '../src/idioma';
import { antecedentes, plagaEnTierra, textoAntecedentes } from '../src/memoriaPlagas';
import { problemaDe, PROBLEMAS, quedaEnTierra } from '../src/problemas';
import Diagnostico from '../src/pantallas/Diagnostico';
import FichaParcela from '../src/pantallas/FichaParcela';
import Plagas from '../src/pantallas/Plagas';
import { leer, montar } from './ayuda/montar';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => AsyncStorage.clear());
afterEach(() => ponerIdioma('es'));

const plaga = (id, problema, tratamiento, resultado, fecha, parcelaId = 'p1') => ({
  id,
  problema,
  tratamiento,
  resultado,
  fecha,
  parcelaId,
  clase: 'plaga',
});

const datos = {
  temporadas: [{ id: 't1', nombre: 'Siempre', inicio: '2020-01-01', fin: '2099-12-31' }],
  parcelas: [
    { id: 'p1', nombre: 'Norte' },
    { id: 'p2', nombre: 'Sur' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-04-20' },
    { id: 's2', cultivo: 'Lechuga', parcelaId: 'p2', temporadaId: 't1', fecha: '2026-04-20' },
  ],
  riegos: [],
  cosechas: [],
  semillas: [],
  plagas: [
    plaga('g1', 'Pulgón', 'Jabón potásico', 'bien', '2026-05-01'),
    plaga('g2', 'pulgones en los brotes', 'jabón potásico ', 'mal', '2025-05-01'),
    plaga('g3', 'Aphids', 'Ajo', 'mal', '2025-04-01'),
    plaga('g4', 'Pulgón', 'Agua', 'pendiente', '2026-06-01'),
  ],
  ajustes: {},
};

test('reconoce cada problema por su nombre en los dos idiomas', () => {
  Object.entries(PROBLEMAS).forEach(([id, p]) => {
    if (p.clase === 'cuidado') return;
    expect(problemaDe(p.es.nombre)).toBe(id);
    expect(problemaDe(p.en.nombre)).toBe(id);
  });
});

test('reconoce plurales, sin tildes y dentro de una frase, y no se inventa nada', () => {
  expect(problemaDe('muchos pulgones')).toBe('pulgon');
  expect(problemaDe('OIDIO')).toBe('oidio');
  expect(problemaDe('un caracol')).toBe('caracoles');
  expect(problemaDe('nematode')).toBe('nematodos');
  ['', undefined, 'hojas feas', 'arroyado', '???'].forEach((x) => expect(problemaDe(x)).toBeNull());
});

test('cuenta las veces y manda lo último que pasó con cada tratamiento', () => {
  const r = antecedentes(datos, 'pulgon');
  expect(r).toEqual({ veces: 4, funciono: ['Jabón potásico'], fallo: ['Ajo'] });
  expect(textoAntecedentes(r)).toBe('Ya lo has apuntado 4 veces. Te funcionó: Jabón potásico. No te funcionó: Ajo.');
  expect(antecedentes(datos, 'pulgon', 'g1').veces).toBe(3);
  expect(textoAntecedentes(antecedentes(datos, 'roya'))).toBe('');
});

test('solo algunas plagas se quedan en la tierra y según el cultivo', () => {
  expect(quedaEnTierra('nematodos', 'Lechuga')).toBe(true);
  expect(quedaEnTierra('escarabajoPatata', 'Patata')).toBe(true);
  expect(quedaEnTierra('escarabajoPatata', 'Lechuga')).toBe(false);
  expect(quedaEnTierra('mildiu', 'Cebolla')).toBe(true);
  expect(quedaEnTierra('mildiu', 'Lechuga')).toBe(false);
  expect(quedaEnTierra('pulgon', 'Tomate')).toBe(false);
  expect(quedaEnTierra('nematodos', 'Cosa rara')).toBe(false);
});

const conNematodos = { ...datos, siembras: [], plagas: [plaga('n1', 'Nematodos', '', 'mal', '2026-05-01')] };
const zanahoria = { cultivo: 'Zanahoria', parcelaId: 'p1', temporadaId: 't1', fecha: '2027-04-10' };

test('avisa al sembrar durante tres años y solo en esa parcela', () => {
  const textos = (s) => consejosSiembra(conNematodos, { ...zanahoria, ...s }).map((c) => c.texto);
  expect(textos({})).toContain(
    'Cuidado, en esta parcela hubo: nematodos (01/05/2026). Puede seguir en la tierra. Mejor siémbralo en otra parcela.',
  );
  expect(textos({ parcelaId: 'p2' }).join()).not.toMatch(/nematodos/);
  expect(plagaEnTierra(conNematodos, { ...zanahoria, fecha: '2030-04-10' })).toBeNull();
  expect(plagaEnTierra(conNematodos, { ...zanahoria, fecha: '2026-04-10' })).toBeNull();
  expect(plagaEnTierra(conNematodos, { ...zanahoria, fecha: '10/04' })).toBeNull();
});

test('la siembra que tuvo la plaga no se avisa a sí misma', () => {
  const plagas = [{ ...conNematodos.plagas[0], siembraId: 's9' }];
  expect(plagaEnTierra({ ...conNematodos, plagas }, { ...zanahoria, id: 's9' })).toBeNull();
});

test('no recomienda la parcela con la plaga en la tierra', () => {
  expect(dondeSembrar(conNematodos, zanahoria).map((x) => x.nombre)).toEqual(['Sur']);
});

test('el diagnóstico dice qué funcionó y lo propone al apuntarlo', async () => {
  const onApuntar = jest.fn();
  const plagas = [plaga('g1', 'Oídio', 'Leche con agua', 'bien', '2026-05-01')];
  await montar(<Diagnostico onCerrar={jest.fn()} onApuntar={onApuntar} />, { ...datos, plagas });
  await fireEvent.press(await screen.findByLabelText('Polvo blanco por encima'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  expect(screen.getByText('Ya lo has apuntado 1 vez. Te funcionó: Leche con agua.')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Apuntarlo: Oídio'));
  expect(onApuntar.mock.calls[0][0]).toMatchObject({ problema: 'Oídio', tratamiento: 'Leche con agua' });
});

test('al apuntar una plaga a mano también lo recuerda', async () => {
  await montar(<Plagas abrirNuevo inicial={{ valores: { parcelaId: 'p1' } }} />, datos);
  await fireEvent.changeText(await screen.findByLabelText('¿Qué has visto?'), 'pulgon');
  expect(screen.getByText(/^Ya lo has apuntado 4 veces\./)).toBeTruthy();
});

test('en la ficha de la parcela se contesta si funcionó', async () => {
  await montar(<FichaParcela id="p1" onCerrar={jest.fn()} onIr={jest.fn()} />, datos);
  expect(await screen.findByText('Plagas sin resolver')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('No funcionó: Pulgón'));
  expect(leer().plagas.find((p) => p.id === 'g4').resultado).toBe('mal');
  expect(screen.queryByText('Plagas sin resolver')).toBeNull();
});

test('desde la ficha se busca qué le pasa a una planta de esa parcela', async () => {
  const onIr = jest.fn();
  await montar(<FichaParcela id="p1" onCerrar={jest.fn()} onIr={onIr} />, datos);
  await fireEvent.press(await screen.findByText('¿Qué le pasa a mi planta?'));
  expect(screen.getByText('Tomate')).toBeTruthy();
  expect(screen.queryByText('Lechuga')).toBeNull();
  await fireEvent.press(screen.getByText('Otra planta'));
  await fireEvent.press(screen.getByLabelText('Polvo blanco por encima'));
  await fireEvent.press(screen.getByText('Ver qué puede ser'));
  await fireEvent.press(screen.getByLabelText('Apuntarlo: Oídio'));
  expect(onIr).toHaveBeenCalledWith('plagas', true, { valores: expect.objectContaining({ parcelaId: 'p1' }) });
});
