import ListaEditable from '../componentes/ListaEditable';
import IconoCultivo from '../componentes/IconoCultivo';
import MiniFotos from '../componentes/MiniFotos';
import { prepararFotos } from '../fotos';
import { conservarDe, textoAguante, textoGastar } from '../conservar';
import { useFestejo } from '../componentes/Festejo';
import { hoy, useDatos } from '../datos';
import {
  claveCultivo,
  cultivosDe,
  nombrePor,
  nombreSiembra,
  numero,
  ordenarPorFecha,
  temporadaActual,
  textoSiembra,
  verFecha,
} from '../util';
import { tituloMes } from '../grupos';
import { t } from '../idioma';
import { colores } from '../estilos';

export default function Cosechas({ abrirNuevo, inicial, onIr }) {
  const { datos, subirFoto, quitarFoto, huerto } = useDatos();
  const { festejar } = useFestejo();
  const campos = [
    {
      clave: 'siembraId',
      etiqueta: t('Siembra'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: ordenarPorFecha(datos.siembras).map((s) => ({ valor: s.id, texto: textoSiembra(s, datos.parcelas) })),
    },
    { clave: 'fecha', etiqueta: t('Fecha'), tipo: 'fecha', obligatorio: true },
    { clave: 'kilos', etiqueta: t('Kilos'), tipo: 'numero', obligatorio: true },
    {
      clave: 'destino',
      extra: true,
      etiqueta: t('¿Para qué es?'),
      tipo: 'chips',
      defecto: 'consumo',
      opciones: [
        { valor: 'consumo', texto: t('Consumo propio') },
        { valor: 'venta', texto: t('Venta') },
      ],
    },
    {
      clave: 'precioVenta',
      extra: true,
      etiqueta: t('Precio de venta (EUR/kg)'),
      tipo: 'numero',
      ejemplo: t('Si lo dejas vacío usamos el precio de mercado'),
      visible: (v) => v.destino === 'venta',
    },
    {
      clave: 'fotos',
      extra: true,
      etiqueta: t('Fotos de la cosecha'),
      tipo: 'fotos',
      soloVer: Boolean(huerto),
      visible: (v) => !huerto || Boolean(v.fotos && v.fotos.length),
    },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo', extra: true },
  ];

  function siembra(c) {
    return datos.siembras.find((x) => x.id === c.siembraId);
  }

  function celebrar(v) {
    const cultivo = siembra(v) ? siembra(v).cultivo : '';
    festejar('cosecha', cultivo);
    return textoGastar(v, cultivo, hoy()) ? textoAguante(conservarDe(cultivo)) : null;
  }

  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const actual = temporadaActual(datos.temporadas, hoy());
  const cosechadas = datos.siembras.filter((s) => datos.cosechas.some((c) => c.siembraId === s.id));
  const filtros = [
    {
      clave: 'verdura',
      titulo: t('Verdura'),
      opciones: cultivosDe(cosechadas),
      aplica: (c, id) => siembra(c) && claveCultivo(siembra(c).cultivo) === id,
    },
    {
      clave: 'parcela',
      titulo: t('Parcela'),
      opciones: datos.parcelas.map((p) => ({ id: p.id, texto: p.nombre })),
      aplica: (c, id) => siembra(c) && siembra(c).parcelaId === id,
    },
    {
      clave: 'temporada',
      titulo: t('Temporada'),
      opciones: temporadas.map((x) => ({ id: x.id, texto: x.nombre })),
      defecto: actual ? actual.id : 'todas',
      aplica: (c, id) => siembra(c) && siembra(c).temporadaId === id,
    },
  ];
  function resumen(lista) {
    const kilos = lista.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
    return (
      lista.length +
      ' ' +
      t(lista.length === 1 ? 'cosecha' : 'cosechas') +
      ' - ' +
      numero(kilos) +
      ' ' +
      t('kg en total')
    );
  }

  return (
    <ListaEditable
      abrirNuevo={abrirNuevo}
      inicial={inicial}
      onIr={onIr}
      alCrear={celebrar}
      renderIcono={(c) => <IconoCultivo cultivo={siembra(c) ? siembra(c).cultivo : ''} />}
      renderPie={(c) => <MiniFotos fotos={c.fotos} />}
      preparar={(v) =>
        huerto
          ? v
          : prepararFotos(
              v,
              datos.cosechas.find((x) => x.id === v.id),
              { subirFoto, quitarFoto },
            )
      }
      tipo="cosechas"
      icono="basket"
      celebra
      grupo={(c) => tituloMes(c.fecha)}
      titulo={t('Cosechas')}
      textoNuevo={t('Nueva cosecha')}
      tituloEditar={t('Editar cosecha')}
      campos={campos}
      nuevo={() => ({ siembraId: undefined, fecha: hoy(), kilos: '', destino: 'consumo', notas: '' })}
      filtros={filtros}
      resumen={resumen}
      validar={(v) => {
        const s = siembra(v);
        return s && v.fecha < s.fecha
          ? t('La cosecha no puede ser anterior a la siembra') + ' (' + verFecha(s.fecha) + ')'
          : null;
      }}
      items={ordenarPorFecha(datos.cosechas)}
      renderTitulo={(c) =>
        (siembra(c) ? nombreSiembra(siembra(c)) : t('Siembra borrada')) + ' - ' + numero(c.kilos) + ' kg'
      }
      renderTexto={(c) => [
        (siembra(c) ? nombrePor(datos.parcelas, siembra(c).parcelaId) + ' - ' : '') + verFecha(c.fecha),
        siembra(c) ? textoGastar(c, siembra(c).cultivo, hoy()) : '',
      ]}
      renderDato={(c) =>
        c.destino === 'venta'
          ? {
              texto:
                t('Venta') +
                (c.precioVenta !== undefined && c.precioVenta !== '' ? ' ' + numero(c.precioVenta, 2) + ' EUR/kg' : ''),
              color: colores.verde,
            }
          : { texto: t('Consumo propio'), color: colores.gris }
      }
    />
  );
}
