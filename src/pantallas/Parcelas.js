import ListaEditable from '../componentes/ListaEditable';
import { hoy, useDatos } from '../datos';
import { colores } from '../estilos';
import { numero, temporadaActual } from '../util';
import { ultimaAgua } from '../avisos';
import { CAUDAL_MANGUERA, diasParaRegar, LITROS_GOTERO, LITROS_REGADERA, tieneGoteoAuto } from '../riego';
import { t } from '../idioma';

export function estadoRiego(agua, cada = 3) {
  if (!agua) return { texto: t('Sin riegos'), color: colores.rojo };
  const dias = agua.dias;
  if (agua.lluvia && dias <= 2)
    return {
      texto: dias === 1 ? t('Llovió ayer') : t('Llovió hace') + ' ' + dias + ' ' + t('días'),
      color: colores.verde,
    };
  if (dias <= 0) return { texto: t('Regada hoy'), color: colores.verde };
  if (dias === 1) return { texto: t('Regada ayer'), color: dias < cada ? colores.verde : colores.naranja };
  if (dias === 2) return { texto: t('Regada hace 2 días'), color: dias < cada ? colores.verde : colores.naranja };
  return {
    texto: dias + ' ' + t('días sin riego'),
    color: dias < cada ? colores.verde : dias === cada ? colores.naranja : colores.rojo,
  };
}

export default function Parcelas() {
  const { datos } = useDatos();
  const actual = temporadaActual(datos.temporadas, hoy());

  function cultivos(id) {
    if (!actual) return '';
    const lista = datos.siembras.filter((s) => s.parcelaId === id && s.temporadaId === actual.id).map((s) => s.cultivo);
    return lista.length ? t('Cultivos:') + ' ' + [...new Set(lista)].join(', ') : '';
  }
  const campos = [
    { clave: 'nombre', etiqueta: t('Nombre'), tipo: 'texto', obligatorio: true, ejemplo: t('Ej: Bancal 1') },
    { clave: 'metros', etiqueta: t('Superficie (m2)'), tipo: 'numero' },
    { clave: 'ubicacion', etiqueta: t('Ubicación'), tipo: 'texto', ejemplo: t('Ej: Terraza') },
    {
      clave: 'aireLibre',
      etiqueta: t('Le cae la lluvia'),
      tipo: 'chips',
      defecto: 'si',
      opciones: [
        { valor: 'si', texto: t('Sí, al aire libre') },
        { valor: 'no', texto: t('No, está cubierta') },
      ],
    },
    {
      clave: 'caudal',
      etiqueta: t('Caudal de la manguera (litros por minuto)'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + CAUDAL_MANGUERA,
    },
    {
      clave: 'regadera',
      etiqueta: t('Litros de la regadera'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + LITROS_REGADERA,
    },
    {
      clave: 'goteros',
      etiqueta: t('Número de goteros'),
      tipo: 'numero',
      ejemplo: t('Déjalo vacío si no tiene goteo'),
    },
    {
      clave: 'litrosGotero',
      etiqueta: t('Litros por hora de cada gotero'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + LITROS_GOTERO,
      visible: (v) => Number(String(v.goteros || '').replace(',', '.')) > 0,
    },
    {
      clave: 'goteoAuto',
      etiqueta: t('Goteo automático (con programador)'),
      tipo: 'chips',
      defecto: 'no',
      visible: (v) => Number(String(v.goteros || '').replace(',', '.')) > 0,
      opciones: [
        { valor: 'no', texto: t('No') },
        { valor: 'si', texto: t('Sí, se apunta solo cada día') },
      ],
    },
    {
      clave: 'goteoMinutos',
      etiqueta: t('Minutos de goteo al día'),
      tipo: 'numero',
      obligatorio: true,
      visible: (v) => Number(String(v.goteros || '').replace(',', '.')) > 0 && v.goteoAuto === 'si',
    },
    {
      clave: 'gastos',
      etiqueta: t('Gastos de la parcela (EUR)'),
      tipo: 'numero',
      ejemplo: t('Alquiler, IBI, abono, semillas...'),
    },
    {
      clave: 'gastosCada',
      etiqueta: t('¿Cada cuánto se pagan?'),
      tipo: 'chips',
      defecto: 'temporada',
      visible: (v) => String(v.gastos || '').trim() !== '',
      opciones: [
        { valor: 'temporada', texto: t('Por temporada') },
        { valor: 'mes', texto: t('Al mes') },
        { valor: 'anio', texto: t('Al año') },
        { valor: 'unico', texto: t('Pago único') },
      ],
    },
    {
      clave: 'gastosFecha',
      etiqueta: t('Fecha del pago'),
      tipo: 'fecha',
      obligatorio: true,
      visible: (v) => String(v.gastos || '').trim() !== '' && v.gastosCada === 'unico',
    },
    {
      clave: 'impuestos',
      etiqueta: t('Impuestos sobre las ventas (%)'),
      tipo: 'numero',
      ejemplo: t('Vacío: el general de la app. 0 si no paga'),
    },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo' },
  ];

  return (
    <ListaEditable
      tipo="parcelas"
      icono="grid"
      titulo={t('Parcelas')}
      textoNuevo={t('Nueva parcela')}
      tituloEditar={t('Editar parcela')}
      campos={campos}
      nuevo={() => ({ nombre: '', metros: '', ubicacion: '', aireLibre: 'si', gastos: '', notas: '' })}
      preparar={(v) => {
        const p = { ...v };
        if (p.goteoAuto === 'si') {
          if (!p.goteoDesde) p.goteoDesde = hoy();
        } else {
          delete p.goteoDesde;
        }
        return p;
      }}
      items={[...datos.parcelas].sort((a, b) => a.nombre.localeCompare(b.nombre))}
      renderTitulo={(p) => p.nombre}
      renderTexto={(p) => [
        [
          p.metros !== '' && p.metros !== undefined ? numero(p.metros, Number.isInteger(p.metros) ? 0 : 1) + ' m2' : '',
          p.ubicacion,
        ]
          .filter(Boolean)
          .join(' - '),
        cultivos(p.id),
      ]}
      renderDato={(p) =>
        tieneGoteoAuto(p)
          ? { texto: t('Goteo automático'), color: colores.verde }
          : estadoRiego(ultimaAgua(datos, p, hoy()), diasParaRegar(datos, p, hoy()) || 3)
      }
      avisoBorrar={t('Se borrarán también sus siembras, riegos y cosechas. ¿Continuar?')}
    />
  );
}
