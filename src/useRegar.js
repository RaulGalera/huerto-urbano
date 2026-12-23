import { useFestejo } from './componentes/Festejo';
import { useNotificacion } from './componentes/Notificacion';
import { hoy, nuevoId, useDatos } from './datos';
import { delGrupo } from './indice';
import { t } from './idioma';
import { riegoRapido } from './riego';

export function useRegar() {
  const { datos, guardar, borrar } = useDatos();
  const { festejar } = useFestejo();
  const { notificar } = useNotificacion();
  const dia = hoy();

  function regadaHoy(p) {
    return delGrupo(datos.riegos, 'parcelaId', p.id).some((r) => r.fecha === dia);
  }

  function regar(elegidas) {
    const parcelas = elegidas.filter((p) => !regadaHoy(p));
    if (!parcelas.length) {
      notificar(t('El riego de hoy ya estaba apuntado.'));
      return;
    }
    const nuevos = parcelas.map((p) => ({ id: nuevoId(), ...riegoRapido(datos, p.id, dia) }));
    nuevos.forEach((r) => guardar('riegos', r));
    festejar('riego');
    const cuales = parcelas.length === 1 ? parcelas[0].nombre : parcelas.length + ' ' + t('parcelas');
    notificar(t('¡Apuntado! Has regado') + ' ' + cuales + '.', () => nuevos.forEach((r) => borrar('riegos', r.id)));
  }

  return { regar, regadaHoy };
}
