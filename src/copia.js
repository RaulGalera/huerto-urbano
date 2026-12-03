import { fechaLocal } from './util';

const LISTAS = ['temporadas', 'parcelas', 'siembras', 'riegos', 'cosechas'];

export function exportarCopia(datos) {
  const copia = { app: 'huerto-urbano', version: 1, fecha: fechaLocal() };
  LISTAS.forEach((l) => {
    copia[l] = datos[l] || [];
  });
  return JSON.stringify(copia);
}
