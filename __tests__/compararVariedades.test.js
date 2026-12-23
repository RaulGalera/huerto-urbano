import { fireEvent, render, screen } from '@testing-library/react-native';
import { compararVariedades } from '../src/compararVariedades';
import CompararVariedades from '../src/componentes/CompararVariedades';
import { crearDatosEjemplo } from '../src/ejemplo';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const HOY = '2026-12-01';
let n = 0;

function siembra(cultivo, variedad, extra = {}) {
  return { id: 's' + n++, cultivo, variedad, fecha: '2026-04-01', cantidad: 4, ...extra };
}

function cosecha(s, fecha, kilos) {
  return { id: 'c' + n++, siembraId: s.id, fecha, kilos };
}

function huerto(pares, plagas = []) {
  return { siembras: pares.map(([s]) => s), cosechas: pares.flatMap(([, c]) => c), plagas };
}

test('compara los kilos por planta y los días de cada variedad', () => {
  const raf = siembra('Tomate', 'Raf');
  const raf2 = siembra('tomates', 'raf', { fecha: '2025-04-01', cantidad: 6 });
  const cherry = siembra('Tomate', 'Tomate cherry', { cantidad: 2 });
  const datos = huerto(
    [
      [raf, [cosecha(raf, '2026-07-10', 4), cosecha(raf, '2026-06-30', 2)]],
      [raf2, [cosecha(raf2, '2025-07-20', 4)]],
      [cherry, [cosecha(cherry, '2026-06-20', 5)]],
    ],
    [{ id: 'x', siembraId: raf.id }],
  );
  const [tomate] = compararVariedades(datos, HOY);
  expect(tomate.variedades.map((v) => v.nombre)).toEqual(['Cherry', 'Raf']);
  expect(tomate.variedades[0]).toMatchObject({ porPlanta: 2.5, dias: 80, plagas: 0, enCurso: false });
  expect(tomate.variedades[1]).toMatchObject({ veces: 2, kilos: 10, plantas: 10, porPlanta: 1, dias: 100, plagas: 1 });
  expect(tomate.mejor).toBe('cherry');
});

test('no compara si solo hay una variedad con cosecha', () => {
  const raf = siembra('Tomate', 'Raf');
  const sin = siembra('Tomate', '');
  const verde = siembra('Tomate', 'Pera');
  const datos = huerto([
    [raf, [cosecha(raf, '2026-07-10', 4)]],
    [sin, [cosecha(sin, '2026-07-10', 4)]],
    [verde, []],
  ]);
  expect(compararVariedades(datos, HOY)).toEqual([]);
});

test('sin número de plantas no inventa los kilos por planta ni elige la mejor', () => {
  const raf = siembra('Tomate', 'Raf', { cantidad: '' });
  const pera = siembra('Tomate', 'Pera');
  const [tomate] = compararVariedades(
    huerto([
      [raf, [cosecha(raf, '2026-07-10', 9)]],
      [pera, [cosecha(pera, '2026-07-10', 4)]],
    ]),
    HOY,
  );
  expect(tomate.variedades.map((v) => v.porPlanta)).toEqual([1, null]);
  expect(tomate.mejor).toBeNull();
});

test('con una diferencia pequeña no dice que una sea mejor', () => {
  const a = siembra('Lechuga', 'Romana');
  const b = siembra('Lechuga', 'Trocadero');
  const [lechuga] = compararVariedades(
    huerto([
      [a, [cosecha(a, '2026-06-10', 4)]],
      [b, [cosecha(b, '2026-06-10', 4.2)]],
    ]),
    HOY,
  );
  expect(lechuga.mejor).toBeNull();
});

test('avisa de la variedad que aún se está cosechando', () => {
  const [tomate] = compararVariedades(crearDatosEjemplo(HOY), HOY);
  expect(tomate.variedades.map((v) => [v.nombre, v.enCurso])).toEqual([
    ['Cherry', true],
    ['Raf', false],
  ]);
});

test('la tarjeta deja elegir el cultivo', async () => {
  const lista = ['Tomate', 'Lechuga'].flatMap((cultivo) =>
    ['Uno', 'Dos'].map((variedad, i) => {
      const s = siembra(cultivo, cultivo + ' ' + variedad);
      return [s, [cosecha(s, '2026-07-01', (i + 1) * (cultivo === 'Tomate' ? 8 : 2))]];
    }),
  );
  await render(<CompararVariedades datos={huerto(lista)} />);
  expect(screen.getByText('1,00 kg por planta')).toBeTruthy();
  await fireEvent.press(screen.getByText('Tomate'));
  expect(screen.getByText('4,00 kg por planta')).toBeTruthy();
  expect(screen.getByLabelText(/^Dos, La que más te da, 4,00 kg por planta, 1 siembra - 16,0 kg/)).toBeTruthy();
});

test('sin nada que comparar no sale la tarjeta', async () => {
  await render(<CompararVariedades datos={huerto([])} />);
  expect(screen.toJSON()).toBeNull();
});
