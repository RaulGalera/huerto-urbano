import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  cambiarTamano,
  conflictos,
  leerPlano,
  moverIndice,
  parejas,
  planoVacio,
  ponerCultivo,
  relacionesDe,
  sugerencias,
  vecinos,
} from '../src/plano';
import Plano from '../src/pantallas/Plano';

const mockGuardar = jest.fn();
let mockParcelas = [];
let mockTemporadas = [];
let mockSiembras = [];
jest.mock('../src/datos', () => ({
  hoy: () => '2026-12-17',
  useDatos: () => ({
    datos: { parcelas: mockParcelas, temporadas: mockTemporadas, siembras: mockSiembras },
    guardar: mockGuardar,
  }),
}));

function plano(filas, columnas, celdas) {
  return { filas, columnas, celdas };
}

describe('logica del plano', () => {
  test('una parcela sin plano tiene uno vacio de 3 por 4', () => {
    expect(leerPlano({})).toEqual(planoVacio(3, 4));
    expect(leerPlano({ plano: { filas: 2, columnas: 2, celdas: ['a'] } }).celdas).toHaveLength(12);
  });

  test('cambiar el tamano conserva lo que ya estaba y respeta los limites', () => {
    const p = plano(2, 2, ['tomate', 'ajo', 'lechuga', '']);
    expect(cambiarTamano(p, 3, 3).celdas).toEqual(['tomate', 'ajo', '', 'lechuga', '', '', '', '', '']);
    expect(cambiarTamano(p, 1, 1).celdas).toEqual(['tomate']);
    const grande = cambiarTamano(p, 50, 0);
    expect([grande.filas, grande.columnas]).toEqual([12, 1]);
  });

  test('los vecinos incluyen las diagonales y no se salen del plano', () => {
    const p = planoVacio(3, 3);
    expect(vecinos(p, 0).sort()).toEqual([1, 3, 4]);
    expect(vecinos(p, 4)).toHaveLength(8);
  });

  test('las flechas mueven la casilla sin salirse', () => {
    const p = planoVacio(2, 3);
    expect(moverIndice(p, 0, 'ArrowRight')).toBe(1);
    expect(moverIndice(p, 0, 'ArrowLeft')).toBe(0);
    expect(moverIndice(p, 1, 'ArrowDown')).toBe(4);
    expect(moverIndice(p, 4, 'ArrowUp')).toBe(1);
    expect(moverIndice(p, 3, 'End')).toBe(5);
    expect(moverIndice(p, 5, 'Home')).toBe(3);
    expect(moverIndice(p, 5, 'a')).toBe(5);
  });

  test('avisa si tomate y patata estan juntas y no si estan separadas', () => {
    const juntas = plano(1, 3, ['tomate', 'patata', '']);
    expect(conflictos(juntas)).toEqual([{ a: 0, b: 1, cultivoA: 'tomate', cultivoB: 'patata' }]);
    expect(parejas(juntas, 'enemiga')).toEqual([{ cultivos: ['patata', 'tomate'], veces: 1 }]);
    expect(relacionesDe(juntas, 0).enemigas).toEqual(['patata']);
    expect(conflictos(plano(1, 3, ['tomate', '', 'patata']))).toEqual([]);
  });

  test('cuenta las buenas parejas', () => {
    const p = plano(2, 2, ['tomate', 'lechuga', 'lechuga', '']);
    expect(parejas(p, 'amiga')).toEqual([{ cultivos: ['lechuga', 'tomate'], veces: 2 }]);
    expect(relacionesDe(p, 0).amigas).toEqual(['lechuga']);
  });

  test('sugiere buenas asociaciones y desaconseja las malas', () => {
    const p = plano(1, 3, ['tomate', '', '']);
    const s = sugerencias(p, 1);
    expect(s.buenas).toEqual(expect.arrayContaining(['lechuga', 'zanahoria', 'cebolla', 'ajo']));
    expect(s.malas).toEqual(expect.arrayContaining(['patata', 'pepino']));
    expect(s.buenas).not.toContain('patata');
    expect(sugerencias(planoVacio(1, 1), 0)).toEqual({ buenas: [], malas: [] });
  });

  test('poner un cultivo no cambia el plano original', () => {
    const p = planoVacio(1, 2);
    const n = ponerCultivo(p, 1, 'ajo');
    expect(n.celdas).toEqual(['', 'ajo']);
    expect(p.celdas).toEqual(['', '']);
  });
});

describe('pantalla del plano', () => {
  beforeEach(() => {
    mockGuardar.mockClear();
    mockTemporadas = [];
    mockSiembras = [];
  });

  test('sugiere que plantar segun la rotacion de la parcela', async () => {
    mockParcelas = [{ id: 'p1', nombre: 'Bancal' }];
    mockTemporadas = [
      { id: 't1', nombre: 'Primavera', inicio: '2026-03-01', fin: '2026-08-31' },
      { id: 't2', nombre: 'Otoño', inicio: '2026-09-01', fin: '2027-02-28' },
    ];
    mockSiembras = [{ id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1' }];
    await render(<Plano onCerrar={() => {}} />);
    expect(screen.getByText('Rotación: después de frutos toca raíces y bulbos, por ejemplo ajo.')).toBeTruthy();
  });

  test('sin parcelas pide crear una', async () => {
    mockParcelas = [];
    await render(<Plano onCerrar={() => {}} />);
    expect(screen.getByText('Primero crea una parcela para dibujar su plano.')).toBeTruthy();
  });

  test('coloca un cultivo y avisa de las plantas incompatibles', async () => {
    mockParcelas = [{ id: 'p1', nombre: 'Bancal', plano: plano(1, 2, ['tomate', '']) }];
    const { rerender } = await render(<Plano onCerrar={() => {}} />);
    await fireEvent.press(screen.getByLabelText('Fila 1, columna 2. vacía'));
    expect(screen.getByText('Buenas para esta casilla')).toBeTruthy();
    expect(screen.queryByLabelText('patata. Se lleva mal aquí')).toBeNull();
    await fireEvent.press(screen.getByText('Ver todos los cultivos'));
    await fireEvent.press(screen.getByLabelText('patata. Se lleva mal aquí'));
    const guardado = mockGuardar.mock.calls[0];
    expect(guardado[0]).toBe('parcelas');
    expect(guardado[1].plano.celdas).toEqual(['tomate', 'patata']);
    mockParcelas = [guardado[1]];
    await rerender(<Plano onCerrar={() => {}} />);
    expect(screen.getByText(/están juntos y se llevan mal/)).toBeTruthy();
    expect(screen.getByLabelText('Fila 1, columna 1. tomate. Se lleva mal con patata')).toBeTruthy();
  });

  test('pone primero lo sembrado en la parcela y deja buscar el resto', async () => {
    mockParcelas = [{ id: 'p1', nombre: 'Bancal' }];
    mockTemporadas = [{ id: 't2', nombre: 'Otoño', inicio: '2026-09-01', fin: '2027-02-28' }];
    mockSiembras = [
      { id: 's1', cultivo: 'Zanahorias', parcelaId: 'p1', temporadaId: 't2' },
      { id: 's2', cultivo: 'Tomate', parcelaId: 'otra', temporadaId: 't2' },
    ];
    await render(<Plano onCerrar={() => {}} />);
    expect(screen.getByText('Lo que has sembrado aquí')).toBeTruthy();
    expect(screen.getByText('Zanahoria')).toBeTruthy();
    expect(screen.getByText('Ajo')).toBeTruthy();
    expect(screen.queryByText('Tomate')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Buscar un cultivo'), 'toma');
    expect(screen.queryByText('Zanahoria')).toBeNull();
    await fireEvent.press(screen.getByText('Tomate'));
    expect(mockGuardar.mock.calls[0][1].plano.celdas[0]).toBe('tomate');
    await fireEvent.changeText(screen.getByLabelText('Buscar un cultivo'), 'xyz');
    expect(screen.getByText('No está en la guía con ese nombre.')).toBeTruthy();
  });

  test('los botones cambian el tamano del plano', async () => {
    mockParcelas = [{ id: 'p1', nombre: 'Bancal' }];
    await render(<Plano onCerrar={() => {}} />);
    await fireEvent.press(screen.getByLabelText('Añadir una fila'));
    expect(mockGuardar.mock.calls[0][1].plano).toMatchObject({ filas: 4, columnas: 4 });
  });

  test('con el teclado se mueve por las casillas y vacia con Supr', async () => {
    mockParcelas = [{ id: 'p1', nombre: 'Bancal', plano: plano(1, 2, ['ajo', 'ajo']) }];
    await render(<Plano onCerrar={() => {}} />);
    const primera = screen.getByLabelText('Fila 1, columna 1. ajo');
    await fireEvent(primera, 'keyDown', { nativeEvent: { key: 'ArrowRight' }, preventDefault: () => {} });
    expect(screen.getByLabelText('Fila 1, columna 2. ajo').props.accessibilityState.selected).toBe(true);
    await fireEvent(screen.getByLabelText('Fila 1, columna 2. ajo'), 'keyDown', {
      nativeEvent: { key: 'Delete' },
      preventDefault: () => {},
    });
    expect(mockGuardar.mock.calls[0][1].plano.celdas).toEqual(['ajo', '']);
  });
});
