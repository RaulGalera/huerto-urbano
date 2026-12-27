import ListaEditable from '../componentes/ListaEditable';
import IconoCultivo from '../componentes/IconoCultivo';
import MiniFotos from '../componentes/MiniFotos';
import { prepararFotos } from '../fotos';
import { conservarDe, textoAguante, textoGastar } from '../conservar';
import { useFestejo } from '../componentes/Festejo';
import { claveComun, cultivosDe } from '../cultivos';
import { hoy, useDatos } from '../datos';
import { delGrupo, porId } from '../indice';
import {
  enTemporada,
  nombrePor,
  nombreSiembra,
  leerNumero,
  numero,
  ordenarPorFecha,
  temporadaActual,
  opcionesSiembra,
  verFecha,
  verKilos,
  cifraKilos,
} from '../util';
import { porCosechar } from '../vivas';
import { tituloMes } from '../grupos';
import { t } from '../idioma';
import { colores } from '../estilos';

function esDe(siembra, temporada) {
  return Boolean(temporada) && siembra.temporadaId === temporada.id;
}

export function pistaKilos(v) {
  const kilos = leerNumero(v.kilos);
  if (!(kilos > 0) || kilos >= 1000) return '';
  if (kilos < 1) return t('Son') + ' ' + numero(kilos * 1000, 0) + ' ' + t('gramos');
  return kilos >= 50 ? t('Son muchos kilos. Si querías poner gramos, 300 gramos son 0,3.') : '';
}

export default function Cosechas({ abrirNuevo, inicial, onIr }) {
  const { datos, subirFoto, quitarFoto, huerto } = useDatos();
  const { festejar } = useFestejo();
  const actual = temporadaActual(datos.temporadas, hoy());
  const vigentes = porCosechar(datos, hoy()).map((x) => x.siembra);
  const enTierra = new Set(vigentes);
  const deAhora = [...vigentes, ...ordenarPorFecha(datos.siembras.filter((s) => !enTierra.has(s)))];
  const deEsta = datos.cosechas.some((c) => siembra(c) && esDe(siembra(c), actual));
  const mezcladas =
    actual && datos.cosechas.some((c) => siembra(c) && enTemporada(c.fecha, actual) && !esDe(siembra(c), actual));
  const campos = [
    {
      clave: 'siembraId',
      etiqueta: t('Siembra'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: opcionesSiembra(deAhora, datos.parcelas),
    },
    { clave: 'fecha', etiqueta: t('Fecha'), tipo: 'fecha', obligatorio: true },
    {
      clave: 'kilos',
      etiqueta: t('Kilos'),
      tipo: 'numero',
      obligatorio: true,
      ejemplo: t('Ej: 1,5'),
      pista: pistaKilos,
    },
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
    return porId(datos.siembras, c.siembraId);
  }

  function celebrar(v) {
    const cultivo = siembra(v) ? siembra(v).cultivo : '';
    festejar('cosecha', cultivo);
    return textoGastar(v, cultivo, hoy()) ? textoAguante(conservarDe(cultivo)) : null;
  }

  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const cosechadas = datos.siembras.filter((s) => delGrupo(datos.cosechas, 'siembraId', s.id).length);
  const filtros = [
    {
      clave: 'verdura',
      titulo: t('Verdura'),
      opciones: cultivosDe(cosechadas),
      aplica: (c, id) => siembra(c) && claveComun(siembra(c).cultivo) === id,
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
      defecto: deEsta && !mezcladas ? actual.id : 'todas',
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
      cifraKilos(kilos) +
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
      nuevo={() => ({
        siembraId: vigentes.length === 1 ? vigentes[0].id : undefined,
        fecha: hoy(),
        kilos: '',
        destino: 'consumo',
        notas: '',
      })}
      filtros={filtros}
      resumen={resumen}
      validar={(v) => {
        const s = siembra(v);
        return s && v.fecha < s.fecha
          ? {
              clave: 'fecha',
              texto: t('La cosecha no puede ser anterior a la siembra') + ' (' + verFecha(s.fecha) + ')',
            }
          : null;
      }}
      items={ordenarPorFecha(datos.cosechas)}
      renderTitulo={(c) => (siembra(c) ? nombreSiembra(siembra(c)) : t('Siembra borrada')) + ' - ' + verKilos(c.kilos)}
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
          : null
      }
    />
  );
}
