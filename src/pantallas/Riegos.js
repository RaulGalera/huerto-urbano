import ListaEditable from '../componentes/ListaEditable';
import { useFestejo } from '../componentes/Festejo';
import { hoy, useDatos } from '../datos';
import { colores } from '../estilos';
import { enTemporada, nombrePor, numero, ordenarPorFecha, temporadaActual, verFecha } from '../util';
import { tituloDia } from '../grupos';
import { t } from '../idioma';
import {
  CAUDAL_MANGUERA,
  litrosCalculados,
  litrosDe,
  LITROS_REGADERA,
  metodoHabitual,
  metodoUsado,
  sumaLitros,
} from '../riego';

export default function Riegos({ abrirNuevo, inicial, onIr }) {
  const { datos } = useDatos();
  const { festejar } = useFestejo();
  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const actual = temporadaActual(datos.temporadas, hoy());
  const filtros = [
    {
      clave: 'parcela',
      titulo: t('Parcela'),
      opciones: datos.parcelas.map((p) => ({ id: p.id, texto: p.nombre })),
      aplica: (r, id) => r.parcelaId === id,
    },
    {
      clave: 'temporada',
      titulo: t('Temporada'),
      opciones: temporadas.map((x) => ({ id: x.id, texto: x.nombre })),
      defecto: actual ? actual.id : 'todas',
      aplica: (r, id) => {
        const x = temporadas.find((y) => y.id === id);
        return enTemporada(r.fecha, x);
      },
    },
    {
      clave: 'metodo',
      titulo: t('Método'),
      opciones: ['Manguera', 'Regadera', 'Goteo'].map((m) => ({ id: m, texto: t(m) })),
      aplica: (r, id) => r.metodo === id,
    },
  ];
  function textoLitros(r) {
    const detalle =
      r.minutos !== undefined && r.minutos !== ''
        ? numero(r.minutos, 0) + ' min'
        : r.regaderas !== undefined && r.regaderas !== ''
          ? numero(r.regaderas, 0) + ' ' + t(Number(r.regaderas) === 1 ? 'regadera' : 'regaderas')
          : '';
    const litros = litrosDe(r, datos.parcelas);
    const partes = [
      detalle,
      litros > 0 ? numero(litros, Number.isInteger(litros) ? 0 : 1) + ' ' + t('litros') : '',
    ].filter(Boolean);
    return partes.join(', ');
  }
  function resumen(lista) {
    const litros = sumaLitros(lista, datos.parcelas);
    return (
      lista.length +
      ' ' +
      t(lista.length === 1 ? 'riego' : 'riegos') +
      (litros > 0 ? ' - ' + numero(litros, 0) + ' ' + t('litros en total') : '')
    );
  }
  function pistaLitros(v) {
    if (String(v.litros || '').trim() !== '') return '';
    const parcela = datos.parcelas.find((p) => p.id === v.parcelaId);
    const n = litrosCalculados(v, parcela);
    if (n !== null) return t('Calculado') + ': ' + numero(n, 0) + ' ' + t('litros');
    if (v.metodo === 'Goteo') return t('Pon los goteros en la parcela, en Más datos, para calcular los litros.');
    if (v.metodo === 'Manguera')
      return (
        t('Calculamos los litros con el caudal de la parcela') +
        ' (' +
        numero((parcela && Number(parcela.caudal)) || CAUDAL_MANGUERA, 0) +
        ' L/min).'
      );
    if (v.metodo === 'Regadera')
      return (
        t('Calculamos los litros con la regadera de la parcela') +
        ' (' +
        numero((parcela && Number(parcela.regadera)) || LITROS_REGADERA, 0) +
        ' L).'
      );
    return '';
  }
  const campos = [
    {
      clave: 'parcelaId',
      etiqueta: t('Parcela'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: datos.parcelas.map((p) => ({ valor: p.id, texto: p.nombre })),
      arrastra: (id, v) => {
        const metodo = v.id ? null : metodoUsado(datos, id);
        return metodo ? { metodo } : {};
      },
    },
    { clave: 'fecha', etiqueta: t('Fecha'), tipo: 'fecha', obligatorio: true },
    {
      clave: 'metodo',
      etiqueta: t('Método'),
      tipo: 'chips',
      opciones: [
        { valor: 'Manguera', texto: t('Manguera') },
        { valor: 'Regadera', texto: t('Regadera') },
        { valor: 'Goteo', texto: t('Goteo') },
      ],
    },
    {
      clave: 'minutos',
      etiqueta: t('Minutos que estuvo abierta'),
      tipo: 'numero',
      ejemplo: t('Ej: 20'),
      rapidos: [5, 10, 15, 20, 30],
      unidad: 'min',
      pista: pistaLitros,
      visible: (v) => v.metodo === 'Manguera',
    },
    {
      clave: 'minutos',
      etiqueta: t('Minutos de goteo'),
      tipo: 'numero',
      ejemplo: t('Ej: 30'),
      rapidos: [15, 30, 45, 60],
      unidad: 'min',
      pista: pistaLitros,
      visible: (v) => v.metodo === 'Goteo',
    },
    {
      clave: 'regaderas',
      etiqueta: t('Número de regaderas'),
      tipo: 'numero',
      ejemplo: t('Ej: 3'),
      rapidos: [1, 2, 3, 4, 5],
      pista: pistaLitros,
      visible: (v) => v.metodo === 'Regadera',
    },
    { clave: 'litros', etiqueta: t('Litros (solo si los sabes)'), tipo: 'numero', extra: true },
  ];
  return (
    <ListaEditable
      abrirNuevo={abrirNuevo}
      inicial={inicial}
      onIr={onIr}
      alCrear={() => festejar('riego')}
      tipo="riegos"
      icono="water"
      grupo={(r) => tituloDia(r.fecha)}
      buscarEn={(r) => verFecha(r.fecha)}
      titulo={t('Riegos')}
      textoNuevo={t('Registrar riego')}
      tituloEditar={t('Editar riego')}
      campos={campos}
      filtros={filtros}
      resumen={resumen}
      nuevo={(f) => ({
        parcelaId: f.parcela !== 'todas' ? f.parcela : datos.parcelas.length === 1 ? datos.parcelas[0].id : undefined,
        fecha: hoy(),
        metodo: metodoHabitual(datos, f.parcela !== 'todas' ? f.parcela : null),
        minutos: '',
        litros: '',
      })}
      items={ordenarPorFecha(datos.riegos)}
      renderTitulo={(r) => nombrePor(datos.parcelas, r.parcelaId)}
      renderTexto={(r) => [[textoLitros(r), r.auto === 'si' ? t('automático') : ''].filter(Boolean).join(' - ')]}
      renderDato={(r) => (r.metodo ? { texto: t(r.metodo), color: colores.gris } : null)}
    />
  );
}
