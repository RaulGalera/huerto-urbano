import { registerRootComponent } from 'expo';
import App from './App';
import { puedeArrancar } from './src/arranque';

if (puedeArrancar()) registerRootComponent(App);
