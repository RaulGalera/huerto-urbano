import { useState } from 'react';
import Chips from '../componentes/Chips';
import Pagina from '../componentes/Pagina';
import { useDatos } from '../datos';
import { t } from '../idioma';
import Cultivos from './calendario/Cultivos';
import MiHuerto from './calendario/MiHuerto';

export default function Calendario({ onCerrar, onIr }) {
  const { datos, huerto } = useDatos();
  const [vista, setVista] = useState('mio');

  function sembrar(cultivo) {
    onCerrar();
    onIr('siembras', true, { valores: { cultivo, origen: 'semilla' } });
  }

  return (
    <Pagina titulo={t('Calendario del año')} onCerrar={onCerrar}>
      <Chips
        opciones={[
          { id: 'mio', texto: t(huerto ? 'Este huerto' : 'Mi huerto') },
          { id: 'todos', texto: t('Todos los cultivos') },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {vista === 'mio' ? (
        <MiHuerto datos={datos} onSembrar={sembrar} />
      ) : (
        <Cultivos datos={datos} onSembrar={sembrar} />
      )}
    </Pagina>
  );
}
