import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { leer, montar } from './ayuda/montar';
import { FestejoProvider, useFestejo } from '../src/componentes/Festejo';
import Transicion from '../src/componentes/Transicion';
import Dibujo from '../src/componentes/Dibujo';
import Cosechas from '../src/pantallas/Cosechas';
import Siembras from '../src/pantallas/Siembras';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const oculto = { includeHiddenElements: true };
const datos = {
  temporadas: [],
  parcelas: [{ id: 'p1', nombre: 'Bancal 1' }],
  siembras: [{ id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2026-03-10' }],
  riegos: [],
  cosechas: [],
};

function Boton({ tipo }) {
  const { festejar } = useFestejo();
  return (
    <Pressable onPress={() => festejar(tipo, 'Tomate')}>
      <Text>dale</Text>
    </Pressable>
  );
}

afterEach(() => jest.useRealTimers());
beforeEach(() => AsyncStorage.clear());

describe('festejos', () => {
  test('el riego suelta gotas y se quita solo', async () => {
    jest.useFakeTimers();
    await render(
      <FestejoProvider>
        <Transicion>
          <Boton tipo="riego" />
        </Transicion>
      </FestejoProvider>,
    );
    await fireEvent.press(screen.getByText('dale'));
    expect(screen.getByTestId('festejo-riego', oculto)).toBeTruthy();
    await act(() => jest.advanceTimersByTime(1600));
    expect(screen.queryByTestId('festejo-riego', oculto)).toBeNull();
  });

  test('la cosecha enseña el cartel y se quita solo', async () => {
    jest.useFakeTimers();
    await render(
      <FestejoProvider>
        <Boton tipo="cosecha" />
      </FestejoProvider>,
    );
    await fireEvent.press(screen.getByText('dale'));
    expect(screen.getByText('¡Buena cosecha!')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(3000));
    expect(screen.queryByText('¡Buena cosecha!')).toBeNull();
  });

  test('sin proveedor no hace nada', async () => {
    await render(<Boton tipo="riego" />);
    await fireEvent.press(screen.getByText('dale'));
    expect(screen.getByText('dale')).toBeTruthy();
  });

  test('se celebra al apuntar una cosecha nueva pero no al editarla', async () => {
    await montar(
      <FestejoProvider>
        <Cosechas />
      </FestejoProvider>,
      { ...datos, cosechas: [{ id: 'c1', siembraId: 's1', fecha: '2026-06-01', kilos: '3', destino: 'consumo' }] },
    );
    await fireEvent.press(await screen.findByText('Tomate - 3,0 kg'));
    await fireEvent.changeText(screen.getByLabelText('Kilos'), '4');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(leer().cosechas[0].kilos).toBe(4);
    expect(screen.queryByText('¡Buena cosecha!')).toBeNull();
  });
});

describe('pantallas vacias', () => {
  test('cada lista tiene su dibujo', async () => {
    for (const tipo of ['siembras', 'riegos', 'cosechas', 'temporadas', 'parcelas', 'plagas', 'busqueda', 'otro']) {
      await render(<Dibujo tipo={tipo} />);
      expect(screen.getByTestId('dibujo-' + tipo, oculto)).toBeTruthy();
      await screen.unmount();
    }
  });

  test('sin datos hay un solo boton para crear', async () => {
    await montar(<Siembras />, { ...datos, siembras: [] });
    expect(await screen.findByTestId('dibujo-siembras', oculto)).toBeTruthy();
    expect(screen.getAllByText('Nueva siembra')).toHaveLength(1);
  });

  test('si la busqueda no encuentra nada se puede ver todo otra vez', async () => {
    const siembras = ['Tomate', 'Ajo', 'Haba', 'Fresa'].map((cultivo, i) => ({
      ...datos.siembras[0],
      id: 's' + i,
      cultivo,
    }));
    await montar(<Siembras />, { ...datos, siembras });
    await fireEvent.changeText(await screen.findByLabelText('Buscar'), 'zzz');
    expect(screen.getByText('No hay resultados con estos filtros.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Ver todo'));
    expect(screen.getByText('Tomate')).toBeTruthy();
  });
});
