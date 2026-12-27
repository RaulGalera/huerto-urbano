import ListaEditable from '../componentes/ListaEditable';
import { hoy, useDatos } from '../datos';
import { colores } from '../estilos';
import { enTemporada, ordenarPorFecha, verFecha, verKilos } from '../util';
import { useCuenta } from '../cuenta';
import { calcularBeneficio, euros } from '../calculos';
import { proponerTemporada } from '../temporadas';
import { t } from '../idioma';

export default function Temporadas({ abrirNuevo, inicial, onIr }) {
  const { datos } = useDatos();
  const { config } = useCuenta();

  function balance(tem) {
    const ids = datos.siembras.filter((s) => s.temporadaId === tem.id).map((s) => s.id);
    const kilos = datos.cosechas
      .filter((c) => ids.includes(c.siembraId))
      .reduce((a, c) => a + (Number(c.kilos) || 0), 0);
    if (!ids.length) return null;
    return (
      ids.length +
      ' ' +
      t(ids.length === 1 ? 'siembra' : 'siembras') +
      ' - ' +
      verKilos(kilos) +
      ' - ' +
      t('Beneficio') +
      ': ' +
      euros(calcularBeneficio(datos, config, tem).beneficio)
    );
  }
  const f = hoy();
  const campos = [
    { clave: 'nombre', etiqueta: t('Nombre'), tipo: 'texto', obligatorio: true, ejemplo: t('Ej: Primavera 2026') },
    { clave: 'inicio', etiqueta: t('Fecha de inicio'), tipo: 'fecha', obligatorio: true },
    { clave: 'fin', etiqueta: t('Fecha de fin'), tipo: 'fecha', obligatorio: true, desde: 'inicio' },
  ];

  return (
    <ListaEditable
      abrirNuevo={abrirNuevo}
      inicial={inicial}
      onIr={onIr}
      tipo="temporadas"
      icono="calendar"
      titulo={t('Temporadas')}
      textoNuevo={t('Nueva temporada')}
      tituloEditar={t('Editar temporada')}
      campos={campos}
      nuevo={() => proponerTemporada(datos.temporadas, f)}
      items={ordenarPorFecha(datos.temporadas, 'inicio')}
      renderTitulo={(tem) => tem.nombre}
      renderTexto={(tem) => [
        verFecha(tem.inicio) + ' - ' + (tem.fin ? verFecha(tem.fin) : t('en curso')),
        balance(tem),
      ]}
      renderDato={(tem) => (enTemporada(f, tem) ? { texto: t('Actual'), color: colores.verde } : null)}
      avisoBorrar={t('Se borrarán también las siembras y cosechas de esta temporada. ¿Continuar?')}
      validar={(v) =>
        v.fin < v.inicio ? { clave: 'fin', texto: t('La fecha de fin no puede ser anterior a la de inicio') } : null
      }
    />
  );
}
