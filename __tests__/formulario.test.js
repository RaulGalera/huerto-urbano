import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import Formulario from '../src/componentes/Formulario';
import { sugerirCultivos } from '../src/sugerencias';
import { ponerTema } from '../src/estilos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const campos = [
  {
    clave: 'cultivo',
    etiqueta: 'Cultivo',
    tipo: 'texto',
    obligatorio: true,
    sugerencias: (texto) => sugerirCultivos(texto, 4, 'es'),
  },
  { clave: 'minutos', etiqueta: 'Minutos', tipo: 'numero', rapidos: [5, 10], unidad: 'min' },
];

async function abrir(extra = {}) {
  const acciones = { onGuardar: jest.fn(), onCerrar: jest.fn(), ...extra };
  await render(<Formulario titulo="Prueba" campos={campos} inicial={{ cultivo: '', minutos: '' }} {...acciones} />);
  return acciones;
}

test('sin escribir propone lo que toca este mes y al escribir busca sin acentos', () => {
  const mes = sugerirCultivos('', 4, 'es');
  expect(mes.titulo).toBe('Para sembrar este mes');
  expect(mes.opciones.length).toBeGreaterThan(0);
  expect(mes.opciones.length).toBeLessThanOrEqual(8);
  expect(sugerirCultivos('zana', 4, 'es').opciones).toEqual([{ clave: 'zanahoria', texto: 'Zanahoria' }]);
  expect(sugerirCultivos('raba', 4, 'es').opciones.map((o) => o.clave)).toEqual(['colirrabano', 'rabano']);
  expect(sugerirCultivos('tom', 4, 'en').opciones[0].texto).toBe('Tomato');
  expect(sugerirCultivos('xyz', 4, 'es').opciones).toEqual([]);
});

test('se rellena tocando la sugerencia y la cantidad rápida', async () => {
  const { onGuardar } = await abrir();
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'tomat');
  await fireEvent.press(screen.getByText('Tomate'));
  await fireEvent.press(screen.getByText('10 min'));
  await fireEvent.press(screen.getByText('Guardar'));
  expect(onGuardar).toHaveBeenCalledWith({ cultivo: 'Tomate', minutos: 10 });
});

test('el campo que falta queda marcado', async () => {
  const { onGuardar } = await abrir();
  await fireEvent.press(screen.getByText('Guardar'));
  expect(onGuardar).not.toHaveBeenCalled();
  expect(screen.getByText('Falta rellenar: Cultivo')).toBeTruthy();
  expect(screen.getByLabelText('Cultivo').props['aria-invalid']).toBe(true);
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Ajo');
  expect(screen.getByLabelText('Cultivo').props['aria-invalid']).toBeUndefined();
});

test('el fallo sale junto a su campo aunque lo encuentre la pantalla', async () => {
  const fallo = { clave: 'minutos', texto: 'Son demasiados minutos' };
  const { onGuardar } = await abrir({ validar: (v) => (v.minutos > 60 ? fallo : null) });
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Ajo');
  await fireEvent.changeText(screen.getByLabelText('Minutos'), '90');
  await fireEvent.press(screen.getByText('Guardar'));
  expect(onGuardar).not.toHaveBeenCalled();
  expect(screen.getAllByText('Son demasiados minutos')).toHaveLength(1);
  expect(screen.getByLabelText('Minutos').props['aria-invalid']).toBe(true);
  await fireEvent.changeText(screen.getByLabelText('Minutos'), '9');
  expect(screen.queryByText('Son demasiados minutos')).toBeNull();
});

test('al elegir un cultivo desaparecen las sugerencias', async () => {
  await abrir();
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'tomat');
  expect(screen.getByText('Cultivos que coinciden')).toBeTruthy();
  await fireEvent.press(screen.getByText('Tomate'));
  expect(screen.queryByText('Cultivos que coinciden')).toBeNull();
});

test('pregunta antes de perder los cambios', async () => {
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { onCerrar } = await abrir();
  await fireEvent.changeText(screen.getByLabelText('Cultivo'), 'Ajo');
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(onCerrar).not.toHaveBeenCalled();
  const botones = alerta.mock.calls[0][2];
  botones.find((b) => b.text === 'Salir sin guardar').onPress();
  expect(onCerrar).toHaveBeenCalledTimes(1);
  alerta.mockRestore();
});

test('sin cambios se cierra sin preguntar', async () => {
  const { onCerrar } = await abrir();
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(onCerrar).toHaveBeenCalledTimes(1);
});

describe('modo sencillo', () => {
  beforeEach(() => ponerTema('claro', 'normal', true));
  afterEach(() => ponerTema('claro', 'normal', false));

  const conExtras = [
    { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', obligatorio: true },
    { clave: 'metros', etiqueta: 'Metros', tipo: 'numero', extra: true },
    { clave: 'notas', etiqueta: 'Notas', tipo: 'texto', extra: true },
  ];

  async function abrirCon(inicial) {
    const onGuardar = jest.fn();
    await render(
      <Formulario titulo="Prueba" campos={conExtras} inicial={inicial} onGuardar={onGuardar} onCerrar={() => {}} />,
    );
    return onGuardar;
  }

  test('los datos opcionales estan plegados y se pueden abrir y cerrar', async () => {
    const onGuardar = await abrirCon({ nombre: 'Bancal' });
    expect(screen.queryByLabelText('Metros')).toBeNull();
    await fireEvent.press(screen.getByText('Más datos (opcional)'));
    await fireEvent.changeText(screen.getByLabelText('Metros'), '4');
    await fireEvent.press(screen.getByText('Menos datos'));
    expect(screen.queryByLabelText('Metros')).toBeNull();
    await fireEvent.press(screen.getByText('Guardar'));
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'Bancal', metros: 4 });
  });

  test('con pocas opciones se elige con un toque y con muchas en un desplegable', async () => {
    const opciones = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco'].map((x) => ({ valor: x, texto: x }));
    const lista = [
      { clave: 'corta', etiqueta: 'Corta', tipo: 'desplegable', obligatorio: true, opciones: opciones.slice(0, 2) },
      { clave: 'larga', etiqueta: 'Larga', tipo: 'desplegable', opciones },
    ];
    const onGuardar = jest.fn();
    await render(<Formulario titulo="Prueba" campos={lista} inicial={{}} onGuardar={onGuardar} onCerrar={() => {}} />);
    expect(screen.queryByLabelText('Corta: Elegir')).toBeNull();
    expect(screen.getByLabelText('Larga: Elegir')).toBeTruthy();
    await fireEvent.press(screen.getByText('Dos'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(onGuardar.mock.calls[0][0].corta).toBe('Dos');
  });

  test('si un dato opcional ya esta puesto se abre desplegado', async () => {
    await abrirCon({ nombre: 'Bancal', notas: 'Con compost' });
    expect(screen.getByLabelText('Notas').props.value).toBe('Con compost');
  });

  test('si falla un dato plegado se despliega y se marca', async () => {
    const onGuardar = await abrirCon({ nombre: 'Bancal' });
    await fireEvent.press(screen.getByText('Más datos (opcional)'));
    await fireEvent.changeText(screen.getByLabelText('Metros'), 'muchos');
    await fireEvent.press(screen.getByText('Menos datos'));
    await fireEvent.press(screen.getByText('Guardar'));
    expect(onGuardar).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Metros').props['aria-invalid']).toBe(true);
  });
});

test('en el modo completo se ven todos los datos sin plegar', async () => {
  const lista = [{ clave: 'notas', etiqueta: 'Notas', tipo: 'texto', extra: true }];
  await render(<Formulario titulo="Prueba" campos={lista} inicial={{}} onGuardar={() => {}} onCerrar={() => {}} />);
  expect(screen.getByLabelText('Notas')).toBeTruthy();
  expect(screen.queryByText('Más datos (opcional)')).toBeNull();
});

test('los datos raros se pliegan tambien en el modo completo, y se abren si ya estan puestos', async () => {
  const lista = [
    { clave: 'notas', etiqueta: 'Notas', tipo: 'texto', extra: true },
    { clave: 'caudal', etiqueta: 'Caudal', tipo: 'numero', raro: true },
  ];
  const abrirCon = (inicial) =>
    render(<Formulario titulo="Prueba" campos={lista} inicial={inicial} onGuardar={() => {}} onCerrar={() => {}} />);
  await abrirCon({});
  expect(screen.getByLabelText('Notas')).toBeTruthy();
  expect(screen.queryByLabelText('Caudal')).toBeNull();
  await fireEvent.press(screen.getByText('Más datos (opcional)'));
  expect(screen.getByLabelText('Caudal')).toBeTruthy();
  await screen.unmount();
  await abrirCon({ caudal: 15 });
  expect(screen.getByLabelText('Caudal').props.value).toBe('15');
});

test('las sugerencias del mes empiezan por lo que mas se planta', () => {
  const claves = (siembras) => sugerirCultivos('', 4, 'es', undefined, siembras).opciones.map((o) => o.clave);
  expect(claves().slice(0, 3)).toEqual(['tomate', 'lechuga', 'pimiento']);
  const mias = [{ cultivo: 'Cilantro' }, { cultivo: 'Cilantro' }, { cultivo: 'Lechuga' }, { cultivo: 'Cosa rara' }];
  expect(claves(mias).slice(0, 3)).toEqual(['cilantro', 'lechuga', 'tomate']);
});
