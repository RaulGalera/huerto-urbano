import {
  consejosSiembra,
  cuandoMeses,
  familiaDe,
  grupoDe,
  relacion,
  repiteFamilia,
  siguienteRotacion,
  temporadaAnterior,
  temporadasPrevias,
  textoRotacion,
  vecinas,
} from '../src/consejos';
import { ponerIdioma } from '../src/idioma';

const datos = {
  temporadas: [
    { id: 't1', nombre: 'Primavera', inicio: '2026-03-01', fin: '2026-08-31' },
    { id: 't2', nombre: 'Otono', inicio: '2026-09-01', fin: '2027-02-28' },
  ],
  parcelas: [
    { id: 'p1', nombre: 'Bancal 1' },
    { id: 'p2', nombre: 'Bancal 2' },
  ],
  siembras: [
    { id: 's1', cultivo: 'Pimiento', parcelaId: 'p1', temporadaId: 't1' },
    { id: 's2', cultivo: 'Judia verde', parcelaId: 'p2', temporadaId: 't1' },
    { id: 's3', cultivo: 'Cebolla', parcelaId: 'p1', temporadaId: 't2' },
    { id: 's4', cultivo: 'Lechuga', parcelaId: 'p1', temporadaId: 't2' },
  ],
};

test('familias y relaciones entre cultivos', () => {
  expect(familiaDe('Tomates')).toBe('solanáceas');
  expect(familiaDe('Kiwi')).toBeNull();
  expect(relacion('tomate', 'Lechugas')).toBe('amiga');
  expect(relacion('Patata', 'tomate')).toBe('enemiga');
  expect(relacion('tomate', 'fresa')).toBeNull();
  expect(relacion('tomate', 'tomate')).toBeNull();
});

test('temporada anterior por fecha de inicio', () => {
  expect(temporadaAnterior(datos.temporadas, 't2').id).toBe('t1');
  expect(temporadaAnterior(datos.temporadas, 't1')).toBeNull();
});

test('avisa si se repite familia en la misma parcela', () => {
  const r = repiteFamilia(datos, { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't2' });
  expect(r).toEqual({ familia: 'solanáceas', temporada: 'Primavera', cultivos: ['Pimiento'] });
  expect(repiteFamilia(datos, { cultivo: 'Tomate', parcelaId: 'p2', temporadaId: 't2' })).toBeNull();
  expect(repiteFamilia(datos, { cultivo: 'Zanahoria', parcelaId: 'p1', temporadaId: 't2' })).toBeNull();
});

test('vecinas amigas y enemigas en la misma parcela y temporada', () => {
  expect(vecinas(datos, { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't2' })).toEqual({
    amigas: ['Cebolla', 'Lechuga'],
    enemigas: [],
  });
  expect(vecinas(datos, { cultivo: 'Guisante', parcelaId: 'p1', temporadaId: 't2' })).toEqual({
    amigas: [],
    enemigas: ['Cebolla'],
  });
  expect(vecinas(datos, { id: 's3', cultivo: 'Cebolla', parcelaId: 'p1', temporadaId: 't2' }).amigas).toEqual([]);
});

test('consejos para el formulario', () => {
  const c = consejosSiembra(datos, { cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 't2' });
  expect(c.map((x) => x.tono)).toEqual(['mal', 'bien', 'bien']);
  expect(c[0].texto).toBe(
    'Rotación: en esta parcela hubo Pimiento (solanáceas) en Primavera. Mejor cambiar de familia para no cansar la tierra.',
  );
  expect(c[1].texto).toMatch(/^Rotación: después de frutos toca raíces y bulbos/);
  expect(c[2].texto).toBe('Se lleva bien con Cebolla, Lechuga, que ya están en esta parcela.');
  expect(consejosSiembra(datos, { cultivo: '', parcelaId: 'p1' })).toEqual([]);
});

const largo = {
  temporadas: [
    { id: 'a', nombre: 'Primavera 2025', inicio: '2025-03-01' },
    { id: 'b', nombre: 'Otoño 2025', inicio: '2025-09-01' },
    { id: 'c', nombre: 'Primavera 2026', inicio: '2026-03-01' },
    { id: 'd', nombre: 'Otoño 2026', inicio: '2026-09-01' },
    { id: 'e', nombre: 'Primavera 2027', inicio: '2027-03-01' },
  ],
  parcelas: [{ id: 'p1', nombre: 'Bancal 1' }],
  siembras: [
    { id: 's1', cultivo: 'Patata', parcelaId: 'p1', temporadaId: 'a' },
    { id: 's2', cultivo: 'Tomate', parcelaId: 'p1', temporadaId: 'c' },
    { id: 's3', cultivo: 'Haba', parcelaId: 'p1', temporadaId: 'd' },
  ],
};

test('temporadas previas recientes en orden', () => {
  expect(temporadasPrevias(largo.temporadas, 'e').map((x) => x.id)).toEqual(['d', 'c', 'b']);
  expect(temporadasPrevias(largo.temporadas, 'e', 1).map((x) => x.id)).toEqual(['d']);
  expect(temporadasPrevias(largo.temporadas, 'zz')).toEqual([]);
});

test('la rotacion mira las ultimas tres temporadas', () => {
  const r = repiteFamilia(largo, { cultivo: 'Pimiento', parcelaId: 'p1', temporadaId: 'e' });
  expect(r).toEqual({ familia: 'solanáceas', temporada: 'Primavera 2026', cultivos: ['Tomate'] });
  expect(repiteFamilia(largo, { cultivo: 'Pimiento', parcelaId: 'p1', temporadaId: 'b' })).toEqual({
    familia: 'solanáceas',
    temporada: 'Primavera 2025',
    cultivos: ['Patata'],
  });
  const sinTomate = { ...largo, siembras: largo.siembras.filter((s) => s.id !== 's2') };
  expect(repiteFamilia(sinTomate, { cultivo: 'Pimiento', parcelaId: 'p1', temporadaId: 'e' })).toBeNull();
});

test('grupos de rotacion', () => {
  expect(grupoDe('Tomate')).toBe('frutos');
  expect(grupoDe('Lechugas')).toBe('hojas y coles');
  expect(grupoDe('Ajo')).toBe('raíces y bulbos');
  expect(grupoDe('Guisante')).toBe('legumbres');
  expect(grupoDe('Fresa')).toBeNull();
  expect(grupoDe('Kiwi')).toBeNull();
});

test('sugiere el siguiente grupo segun la ultima temporada con siembras', () => {
  const s = siguienteRotacion(largo, 'p1', 'e', 3);
  expect(s.grupo).toBe('legumbres');
  expect(s.siguiente).toBe('hojas y coles');
  expect(s.temporada).toBe('Otoño 2026');
  expect(s.cultivos.length).toBeGreaterThan(0);
  expect(s.cultivos.length).toBeLessThanOrEqual(4);
  s.cultivos.forEach((k) => expect(grupoDe(k)).toBe('hojas y coles'));
  expect(siguienteRotacion(largo, 'p1', 'a', 3)).toBeNull();
  expect(siguienteRotacion(largo, 'p2', 'e', 3)).toBeNull();
  expect(siguienteRotacion(largo, 'p1', undefined, 3)).toBeNull();
});

test('las sugerencias prefieren lo que se siembra ese mes', () => {
  const s = siguienteRotacion(largo, 'p1', 'd', 12);
  expect(s.siguiente).toBe('raíces y bulbos');
  expect(s.cultivos).toEqual(['ajo']);
  const sinMes = siguienteRotacion(largo, 'p1', 'd', 7);
  sinMes.cultivos.forEach((k) => expect(grupoDe(k)).toBe('raíces y bulbos'));
});

test('texto de rotacion en los dos idiomas', () => {
  const sig = { grupo: 'frutos', siguiente: 'raíces y bulbos', cultivos: ['ajo', 'cebolla'] };
  expect(textoRotacion(sig)).toBe('Rotación: después de frutos toca raíces y bulbos, por ejemplo ajo, cebolla.');
  ponerIdioma('en');
  expect(textoRotacion(sig)).toBe('Rotation: after fruiting crops comes roots and bulbs, for example garlic, onion.');
  ponerIdioma('es');
});

test('consejos de rotacion en el formulario', () => {
  const vacio = consejosSiembra(largo, { cultivo: '', parcelaId: 'p1', temporadaId: 'e', fecha: '2027-03-10' });
  expect(vacio).toHaveLength(1);
  expect(vacio[0].tono).toBe('bien');
  expect(vacio[0].texto).toMatch(/^Rotación: después de legumbres toca hojas y coles/);
  const buena = consejosSiembra(largo, { cultivo: 'Lechuga', parcelaId: 'p1', temporadaId: 'e', fecha: '2027-03-10' });
  expect(buena).toEqual([
    { tono: 'bien', texto: 'Buen momento: en tu clima se puede sembrar hasta el 31 de octubre.' },
    { tono: 'bien', texto: 'Buena rotación: después de legumbres toca hojas y coles.' },
  ]);
  expect(consejosSiembra(largo, { cultivo: 'Zanahoria', parcelaId: 'p1', temporadaId: 'e' })).toEqual([]);
  expect(consejosSiembra(largo, { cultivo: '', parcelaId: 'p1', temporadaId: 'a' })).toEqual([]);
});

test('dice si la fecha es buena para el clima del huerto', () => {
  const con = (cultivo, fecha, ajustes = {}, id) =>
    consejosSiembra({ ...largo, ajustes }, { id, cultivo, fecha, parcelaId: 'p9', temporadaId: 'e' });
  expect(con('Tomate', '10/05/2027')).toEqual([
    { tono: 'bien', texto: 'Buen momento: en tu clima se puede sembrar hasta el 31 de mayo.' },
  ]);
  expect(con('Tomate', '10/02/2027')[1]).toEqual({
    tono: 'mal',
    texto: 'En tu zona todavía puede helar: siémbralo en semillero o a cubierto.',
  });
  expect(con('Tomate', '10/02/2027', { zona: 'fria' })).toEqual([
    { tono: 'mal', texto: 'Fuera de época: en tu clima se siembra de marzo a mayo.' },
  ]);
  expect(con('Tomate', '10/02/2027', { zona: 'calida' })).toHaveLength(1);
  expect(con('Rábano', '10/12/2027', { zona: 'calida' })).toEqual([]);
  expect(con('Kiwi', '10/02/2027')).toEqual([]);
  expect(con('Tomate', '10/02/2027', {}, 's9')).toEqual([]);
  expect(con('Tomate', '')).toEqual([]);
});

test('los meses seguidos se dicen como un tramo', () => {
  expect(cuandoMeses([2, 3, 4, 5, 6, 7, 8, 9])).toBe('de febrero a septiembre');
  expect(cuandoMeses([1, 10, 11, 12])).toBe('de octubre a enero');
  expect(cuandoMeses([3, 4, 9, 10, 11])).toBe('en marzo y abril y de septiembre a noviembre');
  expect(cuandoMeses([1])).toBe('en enero');
  expect(cuandoMeses([1, 4, 9])).toBe('en enero, abril y septiembre');
  expect(cuandoMeses([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe('todo el año');
  ponerIdioma('en');
  expect(cuandoMeses([2, 3, 4])).toBe('from February to April');
  expect(cuandoMeses([1, 2])).toBe('in January and February');
  ponerIdioma('es');
});
