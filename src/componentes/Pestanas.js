import { Activity, memo } from 'react';
import Transicion from './Transicion';

const Pantalla = memo(function Pantalla({ Dentro, abrirNuevo, inicial, onPerfil, onIr }) {
  return (
    <Transicion>
      <Dentro abrirNuevo={abrirNuevo} inicial={inicial} onPerfil={onPerfil} onIr={onIr} />
    </Transicion>
  );
});

export function alIr(estado, clave, nuevo, inicial = null) {
  const vueltas = { ...estado.vueltas };
  [estado.actual, clave].forEach((c, i) => {
    if (i === 0 || nuevo || c === estado.actual) vueltas[c] = (vueltas[c] || 0) + 1;
  });
  return { actual: clave, nuevo: Boolean(nuevo), inicial, vueltas };
}

export default function Pestanas({ pantallas, preparadas, estado, onPerfil, onIr }) {
  const { actual, nuevo, inicial, vueltas } = estado;
  const montadas = preparadas.includes(actual) ? preparadas : [...preparadas, actual];
  return montadas.map((clave) => {
    const visible = clave === actual;
    return (
      <Activity key={clave + (vueltas[clave] || 0)} mode={visible ? 'visible' : 'hidden'}>
        <Pantalla
          Dentro={pantallas[clave]}
          abrirNuevo={visible && nuevo}
          inicial={visible ? inicial : null}
          onPerfil={onPerfil}
          onIr={onIr}
        />
      </Activity>
    );
  });
}
