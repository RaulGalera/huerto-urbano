import { RESPONSABLE, VERSION_LEGAL } from '../src/legal';
import { textosLegales } from '../src/textos/legal';

test('los textos legales tienen las mismas secciones en los dos idiomas', () => {
  const es = textosLegales('es');
  const en = textosLegales('en');
  expect(es.map((s) => s.titulo)).toEqual([
    'Política de privacidad',
    'Almacenamiento en tu dispositivo y cookies',
    'Aviso legal',
    'Condiciones de uso',
    'Accesibilidad',
  ]);
  expect(en).toHaveLength(es.length);
  es.forEach((s, i) => expect(en[i].parrafos).toHaveLength(s.parrafos.length));
  expect(/^\d{4}-\d{2}-\d{2}(\.\d+)?$/.test(VERSION_LEGAL)).toBe(true);
});

test('la politica cuenta lo que piden Google Play, App Store y el RGPD', () => {
  const texto = textosLegales('es')
    .flatMap((s) => s.parrafos)
    .join(' ');
  [
    RESPONSABLE.email,
    'Qué datos',
    'Base legal',
    'Permisos del móvil',
    'Con quién se comparten',
    'Seguridad',
    'Cuánto tiempo',
    'portabilidad',
    'Borrado sin la app',
    'Tuya',
    'cookies',
    'Qué puedes subir',
    'Ley aplicable',
  ].forEach((frase) => expect(texto).toContain(frase));
});
