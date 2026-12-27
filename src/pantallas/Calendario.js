import { useState } from 'react';
import Chips from '../componentes/Chips';
import Pagina from '../componentes/Pagina';
import { useDatos } from '../datos';
import { t } from '../idioma';
import Cantidades, { useCantidades } from './calendario/Cantidades';
import Cultivos from './calendario/Cultivos';
import MiHuerto from './calendario/MiHuerto';

export default function Calendario({ onCerrar, onIr }) {
  const { datos, huerto } = useDatos();
  const [vista, setVista] = useState('mio');
  const cuentas = useCantidades(datos);

  function sembrar(valores) {
    onCerrar();
    onIr('siembras', true, { valores });
  }

  function sembrarSemilla(cultivo) {
    sembrar({ cultivo, origen: 'semilla' });
  }

  return (
    <Pagina titulo={t('Calendario y cantidades')} onCerrar={onCerrar}>
      <Chips
        opciones={[
          { id: 'mio', texto: t(huerto ? 'Este huerto' : 'Mi huerto') },
          { id: 'todos', texto: t('Todos los cultivos') },
          { id: 'cuanto', texto: t('¿Cuánto siembro?') },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {vista === 'mio' ? <MiHuerto datos={datos} onSembrar={sembrarSemilla} /> : null}
      {vista === 'todos' ? <Cultivos datos={datos} onSembrar={sembrarSemilla} /> : null}
      {vista === 'cuanto' ? <Cantidades datos={datos} cuentas={cuentas} onSembrar={sembrar} /> : null}
    </Pagina>
  );
}
