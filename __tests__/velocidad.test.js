import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { infoCultivo, tiemposPropios } from '../src/cultivos';
import { recordar } from '../src/indice';
import { usePorPartes } from '../src/porPartes';
import { trazoQr } from '../src/qr';
import { siembrasVivas } from '../src/vivas';

test('recordar solo vuelve a calcular cuando cambia algun dato', () => {
  const calcular = jest.fn((a, b) => [a, b]);
  const rapido = recordar(calcular);
  const primero = rapido('a', 1);
  expect(rapido('a', 1)).toBe(primero);
  expect(rapido('a', 2)).toEqual(['a', 2]);
  expect(rapido('a', 1)).toEqual(['a', 1]);
  expect(calcular).toHaveBeenCalledTimes(3);
});

test('las siembras vivas se actualizan al sembrar, al cosechar y al cambiar de dia', () => {
  const lechuga = { id: 's1', cultivo: 'Lechuga', fecha: '2026-03-01', temporadaId: 't1' };
  const datos = { siembras: [lechuga], cosechas: [], temporadas: [] };
  expect(siembrasVivas(datos, '2026-03-10')).toEqual([lechuga]);
  expect(siembrasVivas(datos, '2026-02-10')).toEqual([]);
  const otra = { ...lechuga, id: 's2' };
  expect(siembrasVivas({ ...datos, siembras: [lechuga, otra] }, '2026-03-10')).toHaveLength(2);
  const cosechas = [{ id: 'c1', siembraId: 's1', fecha: '2026-04-20', kilos: 1 }];
  expect(siembrasVivas({ ...datos, cosechas }, '2027-03-10')).toEqual([]);
});

test('los tiempos aprendidos cambian al apuntar otra cosecha', () => {
  const siembras = ['s1', 's2'].map((id) => ({ id, cultivo: 'Rabano', fecha: '2026-03-01' }));
  const cosecha = (siembraId) => ({ id: 'c' + siembraId, siembraId, fecha: '2026-04-15', kilos: 1 });
  const con = tiemposPropios({ siembras, cosechas: siembras.map((s) => cosecha(s.id)) });
  const sin = tiemposPropios({ siembras, cosechas: [] });
  expect(con).not.toEqual(sin);
});

test('un cultivo se reconoce igual la primera vez y las siguientes', () => {
  expect(infoCultivo('Tomates')).toBe(infoCultivo('Tomates'));
  expect(infoCultivo('Tomates')).toBeTruthy();
  expect(infoCultivo('cosa rara')).toBeNull();
  expect(infoCultivo(undefined)).toBeNull();
});

test('cada direccion tiene su codigo QR', () => {
  expect(trazoQr('https://a.es')).toEqual(trazoQr('https://a.es'));
  expect(trazoQr('https://a.es')).not.toEqual(trazoQr('https://b.es'));
});

function Lista({ lista }) {
  return usePorPartes(lista, 2).map((x) => <Text key={x}>{x}</Text>);
}

test('una lista por partes acaba enseñandose entera, tambien si crece o mengua', async () => {
  const { rerender } = await render(<Lista lista={['a', 'b', 'c', 'd']} />);
  expect(screen.getByText('d')).toBeTruthy();
  await rerender(<Lista lista={['a', 'b', 'c', 'd', 'e']} />);
  expect(screen.getByText('e')).toBeTruthy();
  await rerender(<Lista lista={['a']} />);
  expect(screen.getAllByText(/./)).toHaveLength(1);
});
