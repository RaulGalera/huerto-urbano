import { camposVisibles, prepararInicial, revisarCampos, tieneExtras } from '../src/camposFormulario';

const campos = [
  { clave: 'nombre', etiqueta: 'Nombre', obligatorio: true },
  { clave: 'fecha', etiqueta: 'Fecha', tipo: 'fecha' },
  { clave: 'kilos', etiqueta: 'Kilos', tipo: 'numero' },
  { clave: 'destino', etiqueta: 'Destino', extra: true, defecto: 'consumo' },
  { clave: 'precio', etiqueta: 'Precio', tipo: 'numero', extra: true, visible: (v) => v.destino === 'venta' },
];

test('prepara los valores como se escriben en pantalla', () => {
  expect(prepararInicial(campos, { nombre: 'A', fecha: '2026-12-23', kilos: 1.5 })).toEqual({
    nombre: 'A',
    fecha: '23/12/2026',
    kilos: '1,5',
    destino: 'consumo',
  });
});

test('devuelve los datos limpios, con numeros y fechas de verdad', () => {
  const { limpio, clave } = revisarCampos(campos, { nombre: 'A', fecha: '23/12/2026', kilos: '1,5', destino: 'venta' });
  expect(clave).toBeUndefined();
  expect(limpio).toEqual({ nombre: 'A', fecha: '2026-12-23', kilos: 1.5, destino: 'venta' });
});

test('dice que campo esta mal y por que', () => {
  const fallo = (cambios) => revisarCampos(campos, { nombre: 'A', ...cambios });
  expect(fallo({ nombre: ' ' })).toEqual({ clave: 'nombre', texto: 'Falta rellenar: Nombre' });
  expect(fallo({ kilos: 'muchos' })).toEqual({ clave: 'kilos', texto: 'Kilos tiene que ser un número' });
  expect(fallo({ kilos: '-2' }).clave).toBe('kilos');
  expect(fallo({ fecha: '31/02/2026' }).clave).toBe('fecha');
  expect(fallo({ nombre: '<script>alert(1)</script>' }).clave).toBe('nombre');
});

test('lo que no se ve no se revisa ni se guarda', () => {
  const valores = { nombre: 'A', destino: 'consumo', precio: 'mal' };
  expect(camposVisibles(campos, valores).map((c) => c.clave)).not.toContain('precio');
  expect(revisarCampos(campos, valores).limpio).toEqual({ nombre: 'A', destino: 'consumo' });
});

test('sabe si hay algo apuntado en los datos opcionales', () => {
  expect(tieneExtras(campos, { destino: 'consumo' })).toBe(false);
  expect(tieneExtras(campos, { destino: 'venta' })).toBe(true);
});
