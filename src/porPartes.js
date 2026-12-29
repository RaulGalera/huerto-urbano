import { useDeferredValue } from 'react';

export function usePorPartes(lista, primeros) {
  const cuantos = useDeferredValue(lista.length, primeros);
  return lista.slice(0, cuantos);
}
