import { proponerTemporada, temporadaPara } from '../src/temporadas';
import { ponerIdioma } from '../src/idioma';

afterEach(() => ponerIdioma('es'));

test('propone la epoca en la que estamos', () => {
  expect(proponerTemporada([], '2027-05-10')).toEqual({
    nombre: 'Primavera-verano 2027',
    inicio: '2027-03-01',
    fin: '2027-08-31',
  });
  expect(proponerTemporada([], '2026-12-23')).toEqual({
    nombre: 'Otoño-invierno 2026-2027',
    inicio: '2026-09-01',
    fin: '2027-02-28',
  });
});

test('en enero la epoca empezo el ano anterior y en bisiesto acaba el 29', () => {
  expect(proponerTemporada([], '2028-01-15')).toMatchObject({ inicio: '2027-09-01', fin: '2028-02-29' });
});

test('si la epoca actual ya esta creada propone la siguiente', () => {
  const hecha = [{ inicio: '2026-09-01', fin: '2027-02-28' }];
  expect(proponerTemporada(hecha, '2026-12-23')).toMatchObject({
    nombre: 'Primavera-verano 2027',
    inicio: '2027-03-01',
  });
});

test('si la anterior acabo a mitad de epoca empieza al dia siguiente', () => {
  const vieja = [{ inicio: '2026-03-01', fin: '2026-10-15' }];
  expect(proponerTemporada(vieja, '2026-12-23')).toMatchObject({ inicio: '2026-10-16', fin: '2027-02-28' });
});

test('con una temporada sin fecha de fin no propone nada', () => {
  expect(proponerTemporada([{ inicio: '2026-01-01', fin: '' }], '2026-12-23').nombre).toBe('');
});

test('el nombre sale en el idioma de la app', () => {
  ponerIdioma('en');
  expect(proponerTemporada([], '2027-05-10').nombre).toBe('Spring-summer 2027');
});

test('la temporada de una siembra es la epoca de su fecha', () => {
  expect(temporadaPara([], '2026-12-23')).toEqual({
    nombre: 'Otoño-invierno 2026-2027',
    inicio: '2026-09-01',
    fin: '2027-02-28',
  });
  expect(temporadaPara([], '2027-02-28').inicio).toBe('2026-09-01');
  expect(temporadaPara([], '2027-03-01').inicio).toBe('2027-03-01');
});

test('la temporada de una siembra no pisa las que ya hay', () => {
  const hechas = [
    { inicio: '2026-07-01', fin: '2026-10-15' },
    { inicio: '2027-01-10', fin: '2027-05-01' },
  ];
  expect(temporadaPara(hechas, '2026-12-01')).toMatchObject({ inicio: '2026-10-16', fin: '2027-01-09' });
});
