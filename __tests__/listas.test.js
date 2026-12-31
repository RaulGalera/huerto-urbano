import { Alert } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { leer, montar as montarCon } from './ayuda/montar';
import { fechaLocal, verFecha } from '../src/util';
import Temporadas from '../src/pantallas/Temporadas';
import Siembras from '../src/pantallas/Siembras';
import Riegos from '../src/pantallas/Riegos';
import Cosechas, { pistaKilos } from '../src/pantallas/Cosechas';
import Parcelas, { estadoRiego } from '../src/pantallas/Parcelas';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: {
    manipulate: jest.fn(() => ({
      resize: jest.fn(),
      renderAsync: jest.fn(async () => ({ saveAsync: jest.fn(async () => ({ base64: '/9j/QUJD' })) })),
    })),
  },
  SaveFormat: { JPEG: 'jpeg' },
}));

const base = {
  temporadas: [
    { id: 't1', nombre: 'Siempre', inicio: '2000-01-01', fin: '2099-12-31' },
    { id: 't2', nombre: 'Vieja', inicio: '1990-01-01', fin: '1990-06-30' },
  ],
  parcelas: [
    { id: 'p1', nombre: 'Bancal Norte', metros: 4, ubicacion: 'Terraza', gastos: '', aireLibre: 'si' },
    { id: 'p2', nombre: 'Bancal Sur', metros: 2.5, gastos: '', goteros: 4, goteoAuto: 'si', goteoMinutos: 20 },
  ],
  siembras: [
    { id: 's1', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-10', cantidad: 6 },
    { id: 's2', cultivo: 'Lechuga', parcelaId: 'p2', temporadaId: 't1', fecha: '2001-04-01' },
  ],
  riegos: [
    { id: 'r1', parcelaId: 'p1', fecha: '2001-04-01', metodo: 'Manguera', minutos: 10 },
    { id: 'r2', parcelaId: 'p1', fecha: '2001-04-02', metodo: 'Regadera', regaderas: 1 },
    { id: 'r3', parcelaId: 'p2', fecha: '2001-04-03', litros: 7.5 },
  ],
  cosechas: [
    { id: 'c1', siembraId: 's1', fecha: '2001-07-01', kilos: 3, destino: 'venta', precioVenta: 2.5 },
    { id: 'c2', siembraId: 's1', fecha: '2001-07-10', kilos: 1.5 },
    { id: 'c3', siembraId: 'borrada', fecha: '2001-07-11', kilos: 1 },
  ],
  ajustes: {},
};

function montar(hijo, datos = base) {
  return montarCon(hijo, datos);
}

function aceptarBorrado() {
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensaje, botones) => {
    botones.find((b) => b.style === 'destructive').onPress();
  });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('Temporadas', () => {
  test('muestra el balance y marca la temporada actual', async () => {
    await montar(<Temporadas />);
    expect(await screen.findByText('Siempre')).toBeTruthy();
    expect(screen.getByText('Actual')).toBeTruthy();
    expect(screen.getByText('2 siembras - 4,5 kg - Beneficio: 10,40 EUR')).toBeTruthy();
    expect(screen.getByText('Vieja')).toBeTruthy();
  });

  test('no deja guardar una temporada que acaba antes de empezar', async () => {
    await montar(<Temporadas />);
    const hoy = fechaLocal();
    const [a, m] = hoy.split('-').map(Number);
    const antes = m === 1 ? a - 1 + '-12-01' : a + '-' + String(m - 1).padStart(2, '0') + '-01';
    await fireEvent.press(await screen.findByText('Nueva temporada'));
    await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Otoño');
    await fireEvent.press(screen.getByLabelText('Fecha de inicio: Elegir fecha'));
    await fireEvent.press(screen.getByText('Hoy'));
    await fireEvent.press(screen.getByLabelText('Fecha de fin: Elegir fecha'));
    await fireEvent.press(screen.getByLabelText('Mes anterior'));
    await fireEvent.press(screen.getByLabelText(verFecha(antes)));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('La fecha de fin no puede ser anterior a la de inicio')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Fecha de fin: ' + verFecha(antes)));
    await fireEvent.press(screen.getByText('Hoy'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByText('Otoño')).toBeTruthy();
    const otono = leer().temporadas.find((x) => x.nombre === 'Otoño');
    expect(otono).toMatchObject({ inicio: hoy, fin: hoy });
  });

  test('borrar una temporada borra sus siembras y cosechas', async () => {
    aceptarBorrado();
    await montar(<Temporadas />);
    await fireEvent.press(await screen.findByText('Siempre'));
    await fireEvent.press(screen.getByText('Borrar'));
    expect(Alert.alert).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText('Siempre')).toBeNull());
    const d = leer();
    expect(d.siembras).toEqual([]);
    expect(d.cosechas.map((c) => c.id)).toEqual(['c3']);
  });
});

describe('Siembras', () => {
  test('lista las siembras con lo cosechado', async () => {
    await montar(<Siembras />);
    expect(await screen.findByText('Tomate')).toBeTruthy();
    expect(screen.getByText('Bancal Norte - 10/03/2001 - 6 plantas')).toBeTruthy();
    expect(screen.getByText(/2 cosechas - 4,5 kg$/)).toBeTruthy();
    expect(screen.queryByText(/Sin cosechas/)).toBeNull();
    expect(screen.getAllByText(/^Cosecha estimada: /)).toHaveLength(1);
    expect(screen.getByText('2 siembras')).toBeTruthy();
  });

  test('busca por cultivo y filtra por parcela', async () => {
    await montar(<Siembras />);
    await fireEvent.changeText(await screen.findByLabelText('Buscar'), 'lech');
    expect(screen.queryByText('Tomate')).toBeNull();
    expect(screen.getByText('Lechuga')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Borrar búsqueda'));
    expect(screen.getByText('Tomate')).toBeTruthy();
  });

  test('crea una siembra nueva en la temporada actual', async () => {
    await montar(<Siembras abrirNuevo />);
    expect(await screen.findByText('Guardar')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Pimiento');
    await fireEvent.press(screen.getByLabelText('Parcela: Elegir'));
    await fireEvent.press(screen.getByText('Bancal Sur'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByText('Pimiento')).toBeTruthy();
    const nueva = leer().siembras.find((s) => s.cultivo === 'Pimiento');
    expect(nueva).toMatchObject({ parcelaId: 'p2', temporadaId: 't1' });
  });

  test('pide la parcela antes de guardar', async () => {
    await montar(<Siembras abrirNuevo />);
    await fireEvent.changeText(await screen.findByLabelText('Cultivo'), 'Pimiento');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('Falta rellenar: Parcela')).toBeTruthy();
  });

  test('no deja guardar codigo en las notas', async () => {
    await montar(<Siembras abrirNuevo />);
    await fireEvent.changeText(await screen.findByLabelText('Cultivo'), '<script>alert(1)</script>');
    await fireEvent.press(screen.getByLabelText('Parcela: Elegir'));
    await fireEvent.press(screen.getByText('Bancal Sur'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText(/Cultivo no puede llevar código/)).toBeTruthy();
    expect(leer().siembras.some((s) => s.cultivo.includes('script'))).toBe(false);
  });
});

describe('Riegos', () => {
  test('muestra minutos, regaderas y litros de cada riego', async () => {
    await montar(<Riegos />);
    expect(await screen.findByText('3 riegos - 138 litros en total')).toBeTruthy();
    expect(screen.getByText('Domingo, 1 de abril de 2001')).toBeTruthy();
    expect(screen.getByText('10 min, 120 litros')).toBeTruthy();
    expect(screen.getByText('1 regadera, 10 litros')).toBeTruthy();
    expect(screen.getByText('7,5 litros')).toBeTruthy();
  });

  test('sin litros apuntados no dice cero litros', async () => {
    await montar(<Riegos />, { ...base, riegos: [{ id: 'r1', parcelaId: 'p1', fecha: '2001-04-01' }] });
    expect(await screen.findByText('1 riego')).toBeTruthy();
    expect(screen.queryByText(/0 litros/)).toBeNull();
  });

  test('calcula los litros segun el metodo mientras se rellena', async () => {
    await montar(<Riegos abrirNuevo />);
    await fireEvent.press(await screen.findByLabelText('Parcela: Elegir'));
    await fireEvent.press(screen.getAllByText('Bancal Norte').at(-1));
    expect(screen.getByLabelText('Número de regaderas')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Manguera').at(-1));
    expect(screen.getByText(/Calculamos los litros con el caudal de la parcela/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Minutos que estuvo abierta'), '5');
    expect(screen.getByText(/^Calculado: /)).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Regadera').at(-1));
    expect(screen.getByText(/Calculamos los litros con la regadera/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Número de regaderas'), '2');
    await fireEvent.press(screen.getAllByText('Goteo').at(-1));
    expect(screen.getByText('Pon los goteros en la parcela, en Más datos, para calcular los litros.')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Regadera').at(-1));
    await fireEvent.press(screen.getByText('Guardar'));
    await waitFor(() => expect(leer().riegos).toHaveLength(4));
    const nuevo = leer().riegos.find((r) => !['r1', 'r2', 'r3'].includes(r.id));
    expect(nuevo).toMatchObject({ parcelaId: 'p1', metodo: 'Regadera', regaderas: 2 });
    expect(nuevo.minutos).toBeUndefined();
  });

  test('al elegir la parcela sale su metodo de siempre, si no se ha elegido otro', async () => {
    const datos = {
      ...base,
      riegos: [
        { id: 'r1', parcelaId: 'p1', fecha: '2001-04-01', metodo: 'Manguera', minutos: 10 },
        { id: 'r2', parcelaId: 'p2', fecha: '2001-04-02', metodo: 'Regadera', regaderas: 1 },
      ],
    };
    const elegir = async (actual, parcela) => {
      await fireEvent.press(screen.getByLabelText('Parcela: ' + actual));
      await fireEvent.press(screen.getAllByText(parcela).at(-1));
    };
    await montar(<Riegos abrirNuevo />, datos);
    await screen.findByLabelText('Parcela: Elegir');
    expect(screen.getByLabelText('Número de regaderas')).toBeTruthy();
    await elegir('Elegir', 'Bancal Norte');
    expect(screen.getByLabelText('Minutos que estuvo abierta')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Goteo').at(-1));
    await elegir('Bancal Norte', 'Bancal Sur');
    expect(screen.getByLabelText('Minutos de goteo')).toBeTruthy();
  });

  test('al cambiar de parcela un riego ya apuntado no se toca su metodo', async () => {
    const otro = { id: 'r4', parcelaId: 'p2', fecha: '2001-04-04', metodo: 'Manguera', minutos: 5 };
    await montar(<Riegos />, { ...base, riegos: [...base.riegos, otro] });
    await fireEvent.press(await screen.findByText('1 regadera, 10 litros'));
    await fireEvent.press(await screen.findByLabelText('Parcela: Bancal Norte'));
    await fireEvent.press(screen.getAllByText('Bancal Sur').at(-1));
    expect(screen.getByLabelText('Número de regaderas')).toBeTruthy();
  });

  test('filtra por metodo con el panel de filtros', async () => {
    await montar(<Riegos />);
    await fireEvent.press(await screen.findByLabelText(/Filtros/));
    await fireEvent.press(screen.getAllByText('Regadera').at(-1));
    await fireEvent.press(screen.getByText(/^Ver 1 resultado/));
    expect(screen.getByText('1 riego - 10 litros en total')).toBeTruthy();
  });
});

describe('Cosechas', () => {
  test('muestra venta, consumo y siembras borradas', async () => {
    await montar(<Cosechas />);
    expect(await screen.findByText('Tomate - 3 kg')).toBeTruthy();
    expect(screen.getByText('Venta 2,50 EUR/kg')).toBeTruthy();
    expect(screen.getByText('2 cosechas - 4,5 kg en total')).toBeTruthy();
    expect(screen.queryByText('Siembra borrada - 1 kg')).toBeNull();
    await fireEvent.press(screen.getByText('Siempre'));
    expect(screen.getByText('Siembra borrada - 1 kg')).toBeTruthy();
    expect(screen.queryByText('Consumo propio')).toBeNull();
    expect(screen.getByText('3 cosechas - 5,5 kg en total')).toBeTruthy();
  });

  test('no deja apuntar una cosecha antes de la siembra', async () => {
    const futura = { id: 's9', cultivo: 'Calabaza', parcelaId: 'p1', temporadaId: 't1', fecha: '2099-01-01' };
    await montar(<Cosechas abrirNuevo />, { ...base, siembras: [...base.siembras, futura] });
    await fireEvent.press(await screen.findByLabelText('Siembra: Elegir'));
    await fireEvent.press(screen.getByText(/^Calabaza/));
    await fireEvent.changeText(screen.getByLabelText('Kilos'), '2');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('La cosecha no puede ser anterior a la siembra (01/01/2099)')).toBeTruthy();
  });

  test('guarda una venta con su precio', async () => {
    await montar(<Cosechas abrirNuevo />);
    await fireEvent.press(await screen.findByLabelText('Siembra: Elegir'));
    await fireEvent.press(screen.getByText(/^Lechuga/));
    await fireEvent.changeText(screen.getByLabelText('Kilos'), '1,25');
    await fireEvent.press(screen.getByText('Venta'));
    await fireEvent.changeText(screen.getByLabelText('Precio de venta (EUR/kg)'), '3');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByText('Lechuga - 1,25 kg')).toBeTruthy();
    const nueva = leer().cosechas.find((c) => c.siembraId === 's2');
    expect(nueva).toMatchObject({ kilos: 1.25, destino: 'venta', precioVenta: 3 });
  });

  test('editar y cancelar no cambia nada', async () => {
    await montar(<Cosechas />);
    await fireEvent.press(await screen.findByText('Tomate - 3 kg'));
    expect(screen.getByText('Editar cosecha')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.queryByText('Editar cosecha')).toBeNull();
    expect(leer().cosechas).toHaveLength(3);
  });
});

describe('Parcelas', () => {
  test('estadoRiego avisa segun los dias sin agua', () => {
    expect(estadoRiego(null).texto).toBe('Sin riegos');
    expect(estadoRiego({ dias: 0, lluvia: true }).texto).toBe('Ha llovido hoy');
    expect(estadoRiego({ dias: 1, lluvia: true }).texto).toBe('Llovió ayer');
    expect(estadoRiego({ dias: 2, lluvia: true }).texto).toBe('Llovió hace 2 días');
    expect(estadoRiego({ dias: 0 }).texto).toBe('Regada hoy');
    expect(estadoRiego({ dias: 1 }).texto).toBe('Regada ayer');
    expect(estadoRiego({ dias: 2 }).texto).toBe('Regada hace 2 días');
    const tres = estadoRiego({ dias: 3 }, 3);
    const cinco = estadoRiego({ dias: 5 }, 3);
    expect(tres.texto).toBe('3 días sin riego');
    expect(tres.color).not.toBe(cinco.color);
  });

  const conGoteo = {
    ...base,
    parcelas: base.parcelas.map((p) => (p.id === 'p2' ? { ...p, goteoDesde: '2001-01-01' } : p)),
  };

  test('lista las parcelas con superficie, cultivos y riego', async () => {
    await montar(<Parcelas />, conGoteo);
    expect(await screen.findByText('Bancal Norte')).toBeTruthy();
    expect(screen.getByText('4 m2 - Terraza')).toBeTruthy();
    expect(screen.getByText('2,5 m2')).toBeTruthy();
    expect(screen.getByText('Cultivos: Tomate')).toBeTruthy();
    expect(screen.getByText('Goteo automático')).toBeTruthy();
    expect(screen.getByText(/^\d+ días sin riego$/)).toBeTruthy();
    await waitFor(() => expect(leer().riegos.some((r) => r.parcelaId === 'p2' && r.auto === 'si')).toBe(true));
  });

  test('crea una parcela con goteo automatico', async () => {
    await montar(<Parcelas abrirNuevo />);
    await fireEvent.changeText(await screen.findByLabelText('Nombre'), 'Maceta');
    await fireEvent.press(screen.getByText('Más datos (opcional)'));
    expect(screen.queryByLabelText('Minutos de goteo al día')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Número de goteros'), '3');
    await fireEvent.press(screen.getByText('Sí, se apunta solo cada día'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('Falta rellenar: Minutos de goteo al día')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Minutos de goteo al día'), '15');
    await fireEvent.press(screen.getByText('Guardar'));
    expect(await screen.findByText('Maceta')).toBeTruthy();
    const p = leer().parcelas.find((x) => x.nombre === 'Maceta');
    expect(p).toMatchObject({ goteros: 3, goteoAuto: 'si', goteoMinutos: 15 });
    expect(p.goteoDesde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('quitar el goteo automatico borra la fecha de inicio', async () => {
    await montar(<Parcelas />, conGoteo);
    await fireEvent.press(await screen.findByText('Bancal Sur'));
    await fireEvent.press(screen.getByText('No'));
    await fireEvent.press(screen.getByText('Guardar'));
    await waitFor(() => expect(leer().parcelas.find((x) => x.id === 'p2').goteoAuto).toBe('no'));
    expect(leer().parcelas.find((x) => x.id === 'p2').goteoDesde).toBeUndefined();
  });

  test('los gastos de pago unico piden la fecha', async () => {
    await montar(<Parcelas abrirNuevo />);
    await fireEvent.changeText(await screen.findByLabelText('Nombre'), 'Huerto');
    expect(screen.queryByLabelText('Gastos de la parcela (EUR)')).toBeNull();
    await fireEvent.press(screen.getByText('Más datos (opcional)'));
    expect(screen.queryByText('¿Cada cuánto se pagan?')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Gastos de la parcela (EUR)'), '50');
    await fireEvent.press(screen.getByText('Pago único'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(screen.getByText('Falta rellenar: Fecha del pago')).toBeTruthy();
  });

  test('sube las fotos nuevas al guardar', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file://a.jpg', width: 800, height: 600 }],
    });
    await montar(<Parcelas />);
    await fireEvent.press(await screen.findByText('Bancal Norte'));
    await fireEvent.press(screen.getByText('Añadir foto'));
    expect(await screen.findByLabelText('Quitar Foto 1 de 1')).toBeTruthy();
    await fireEvent.press(screen.getByText('Guardar'));
    await waitFor(() => expect(leer().parcelas.find((x) => x.id === 'p1').fotos).toHaveLength(1));
    const id = leer().parcelas.find((x) => x.id === 'p1').fotos[0];
    expect(await AsyncStorage.getItem('huerto_foto_' + id)).toContain('QUJD');
  });

  test('avisa si no se puede abrir la foto', async () => {
    ImagePicker.launchImageLibraryAsync.mockRejectedValue(new Error('no'));
    await montar(<Parcelas abrirNuevo />);
    await fireEvent.press(await screen.findByText('Añadir foto'));
    expect(await screen.findByText('No se pudo abrir la foto')).toBeTruthy();
  });

  test('borrar una parcela borra sus siembras, riegos y cosechas', async () => {
    aceptarBorrado();
    await montar(<Parcelas />);
    await fireEvent.press(await screen.findByText('Bancal Norte'));
    await fireEvent.press(screen.getByText('Borrar'));
    await waitFor(() => expect(screen.queryByText('Bancal Norte')).toBeNull());
    const d = leer();
    expect(d.siembras.map((s) => s.id)).toEqual(['s2']);
    expect(d.riegos.map((r) => r.id)).toEqual(['r3']);
    expect(d.cosechas.map((c) => c.id)).toEqual(['c3']);
  });

  test('abre el plano del huerto', async () => {
    await montar(<Parcelas />);
    await fireEvent.press(await screen.findByText('Plano'));
    expect(await screen.findByText('Plano del huerto')).toBeTruthy();
  });

  test('sin parcelas invita a crear la primera', async () => {
    await montar(<Parcelas />, { ...base, parcelas: [] });
    expect(await screen.findByText(/Una parcela es el sitio donde cultivas/)).toBeTruthy();
    expect(screen.queryByText('Plano')).toBeNull();
    expect(screen.queryByLabelText('Buscar')).toBeNull();
  });
});

describe('ayudas al apuntar una cosecha', () => {
  test('dice los gramos y avisa si parecen demasiados kilos', () => {
    expect(pistaKilos({ kilos: '0,3' })).toBe('Son 300 gramos');
    expect(pistaKilos({ kilos: '300' })).toMatch(/300 gramos son 0,3/);
    expect(pistaKilos({ kilos: '2' })).toBe('');
    expect(pistaKilos({ kilos: '' })).toBe('');
    expect(pistaKilos({ kilos: 'x' })).toBe('');
  });

  test('las siembras de la temporada actual salen primero', async () => {
    const siembras = [
      { id: 'v', cultivo: 'Ajo', parcelaId: 'p1', temporadaId: 't2', fecha: '2020-02-01' },
      { id: 'n', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't1', fecha: '2001-03-10' },
    ];
    await montar(<Cosechas abrirNuevo />, { ...base, siembras, cosechas: [] });
    expect(await screen.findByLabelText('Siembra: Tomate - Bancal Norte')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Siembra: Tomate - Bancal Norte'));
    const textos = screen.getAllByText(/ - Bancal Norte$/).map((x) => x.props.children);
    expect(textos.slice(-2)).toEqual(['Tomate - Bancal Norte', 'Ajo - Bancal Norte']);
  });
});
