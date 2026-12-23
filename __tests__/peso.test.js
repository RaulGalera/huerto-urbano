import fs from 'fs';
import path from 'path';
import { render, screen } from '@testing-library/react-native';
import { cultivos } from '../src/cultivos';
import { iconoCultivo, imagenCultivo } from '../src/iconosCultivo';
import FiguraCultivo from '../src/componentes/FiguraCultivo';

const raiz = path.join(__dirname, '..');

function archivos(carpeta) {
  return fs
    .readdirSync(carpeta, { withFileTypes: true })
    .flatMap((f) => (f.isDirectory() ? archivos(path.join(carpeta, f.name)) : [path.join(carpeta, f.name)]))
    .filter((f) => f.endsWith('.js'));
}

test('ningun archivo carga un paquete entero de fuentes o de iconos', () => {
  const pesados = [path.join(raiz, 'App.js'), ...archivos(path.join(raiz, 'src'))].filter((f) =>
    /from '(@expo\/vector-icons|@expo-google-fonts\/[a-z-]+)'/.test(fs.readFileSync(f, 'utf8')),
  );
  expect(pesados).toEqual([]);
});

test('todos los cultivos tienen imagen o dibujo propio', () => {
  Object.keys(cultivos).forEach((c) => {
    const { imagen, dibujo } = iconoCultivo(c);
    expect([c, Boolean(dibujo || imagenCultivo(imagen))]).toEqual([c, true]);
  });
});

test('un cultivo desconocido se dibuja como un brote', async () => {
  await render(<FiguraCultivo cultivo="Planta rara" tamano={30} />);
  const figura = screen.toJSON();
  expect(figura.type).toBe('Image');
  expect(figura.props.source).toEqual(imagenCultivo('brote'));
});
