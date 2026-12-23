import { Pressable, Text } from 'react-native';
import ListaEditable from '../componentes/ListaEditable';
import IconoCultivo from '../componentes/IconoCultivo';
import { hoy, useDatos } from '../datos';
import { zonaDe } from '../clima';
import { estilos } from '../estilos';
import { idioma, t } from '../idioma';
import { estadoSemilla, ordenarSemillas, sirve, textoEpoca, verEstado } from '../semillas';
import { sugerirCultivos } from '../sugerencias';
import { nombreSiembra, numero, verFecha } from '../util';
import { sugerirVariedades } from '../variedades';

export default function Semillas({ onIr }) {
  const { datos } = useDatos();
  const fecha = hoy();
  const zona = zonaDe(datos.ajustes);

  const campos = [
    {
      clave: 'cultivo',
      etiqueta: t('Cultivo'),
      tipo: 'texto',
      obligatorio: true,
      ejemplo: t('Ej: Tomate'),
      sugerencias: (texto) => sugerirCultivos(texto, Number(fecha.slice(5, 7)), idioma(), zona),
    },
    {
      clave: 'variedad',
      etiqueta: t('Variedad'),
      tipo: 'texto',
      ejemplo: t('Ej: Raf. Si no la sabes, déjalo vacío'),
      sugerencias: (_, valores) => sugerirVariedades(datos.siembras, valores.cultivo),
    },
    { clave: 'cantidad', etiqueta: t('Semillas que quedan (más o menos)'), tipo: 'numero' },
    { clave: 'caducidad', etiqueta: t('Consumir antes de'), tipo: 'fecha' },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo' },
  ];

  function sembrar(s) {
    onIr('siembras', true, { semillaId: s.id, valores: { cultivo: s.cultivo, variedad: s.variedad || '' } });
  }

  return (
    <ListaEditable
      onIr={onIr}
      tipo="semillas"
      icono="file-tray-full"
      titulo={t('Mis semillas')}
      textoNuevo={t('Nuevas semillas')}
      tituloEditar={t('Editar semillas')}
      campos={campos}
      nuevo={() => ({ cultivo: '', variedad: '', cantidad: '', caducidad: '', notas: '' })}
      items={ordenarSemillas(datos.semillas, fecha, zona)}
      renderIcono={(s) => <IconoCultivo cultivo={s.cultivo} tamano={44} />}
      renderTitulo={nombreSiembra}
      renderTexto={(s) => [
        [
          s.cantidad ? numero(s.cantidad, 0) + ' ' + t(Number(s.cantidad) === 1 ? 'semilla' : 'semillas') : '',
          s.caducidad ? t('antes del') + ' ' + verFecha(s.caducidad) : '',
        ]
          .filter(Boolean)
          .join(' - '),
        textoEpoca(s, fecha, zona),
      ]}
      renderDato={(s) => verEstado(estadoSemilla(s, fecha, zona))}
      renderAccion={(s) =>
        sirve(s, fecha) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Sembrar') + ' ' + nombreSiembra(s)}
            onPress={() => sembrar(s)}
            style={[estilos.botonSecundario, { minHeight: 44 }]}
          >
            <Text style={estilos.botonSecundarioTexto}>{t('Sembrar')}</Text>
          </Pressable>
        ) : null
      }
    />
  );
}
