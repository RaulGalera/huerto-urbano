import fs from 'fs';
import path from 'path';
import { ponerEspacio } from '../plugins/espacio-android';

test('el plugin amplia el almacen de Android sin repetir la propiedad', () => {
  const antes = [
    { type: 'property', key: 'hermesEnabled', value: 'true' },
    { type: 'property', key: 'AsyncStorage_db_size_in_MB', value: '6' },
  ];
  expect(ponerEspacio(antes, 60)).toEqual([
    antes[0],
    { type: 'property', key: 'AsyncStorage_db_size_in_MB', value: '60' },
  ]);
});

test('la propiedad es la que lee el almacen instalado', () => {
  const gradle = path.join(
    __dirname,
    '../node_modules/@react-native-async-storage/async-storage/android/config.gradle',
  );
  expect(fs.readFileSync(gradle, 'utf8')).toContain('AsyncStorage_db_size_in_MB');
  expect(require('../app.json').expo.plugins).toContain('./plugins/espacio-android');
});
