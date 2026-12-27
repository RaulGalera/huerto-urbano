import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import ListaEditable from '../componentes/ListaEditable';
import { hoy, useDatos } from '../datos';
import { colores, estilos } from '../estilos';
import { nombrePor, nombreSiembra, opcionesSiembra, ordenarPorFecha, verFecha } from '../util';
import { t } from '../idioma';
import { antecedentes, textoAntecedentes } from '../memoriaPlagas';
import { problemaDe } from '../problemas';
import Diagnostico from './Diagnostico';

export const RESULTADOS = [
  { valor: 'pendiente', texto: 'Sin saber aún', color: 'gris' },
  { valor: 'bien', texto: 'Funcionó', color: 'verde' },
  { valor: 'regular', texto: 'A medias', color: 'naranja' },
  { valor: 'mal', texto: 'No funcionó', color: 'rojo' },
];

export function datoResultado(valor) {
  const r = RESULTADOS.find((x) => x.valor === valor);
  if (!r) return null;
  return { texto: t(r.texto), color: colores[r.color] || colores.gris };
}

export default function Plagas({ abrirNuevo, inicial, onIr }) {
  const { datos, puedeCambiar } = useDatos();
  const [diagnostico, setDiagnostico] = useState(false);
  const editable = !puedeCambiar || puedeCambiar('plagas');
  const plagas = datos.plagas || [];

  function siembra(p) {
    return p.siembraId ? datos.siembras.find((s) => s.id === p.siembraId) : null;
  }

  function loDeAntes(v) {
    const id = problemaDe(v.problema);
    return id ? textoAntecedentes(antecedentes(datos, id, v.id)) : '';
  }

  const campos = [
    {
      clave: 'parcelaId',
      etiqueta: t('Parcela'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: datos.parcelas.map((p) => ({ valor: p.id, texto: p.nombre })),
    },
    {
      clave: 'siembraId',
      etiqueta: t('Planta afectada'),
      tipo: 'desplegable',
      opciones: [
        { valor: '', texto: t('Toda la parcela') },
        ...opcionesSiembra(ordenarPorFecha(datos.siembras), datos.parcelas),
      ],
    },
    { clave: 'fecha', etiqueta: t('Fecha'), tipo: 'fecha', obligatorio: true },
    {
      clave: 'clase',
      etiqueta: t('¿Qué es?'),
      tipo: 'chips',
      defecto: 'plaga',
      opciones: [
        { valor: 'plaga', texto: t('Plaga (bichos)') },
        { valor: 'enfermedad', texto: t('Enfermedad (hongos...)') },
      ],
    },
    { clave: 'problema', etiqueta: t('¿Qué has visto?'), obligatorio: true, ejemplo: t('Ej: pulgón, oídio') },
    { clave: 'tratamiento', etiqueta: t('Tratamiento aplicado'), ejemplo: t('Ej: jabón potásico'), pista: loDeAntes },
    {
      clave: 'resultado',
      extra: (v) => !v.id,
      etiqueta: t('¿Funcionó?'),
      tipo: 'chips',
      defecto: 'pendiente',
      opciones: RESULTADOS.map((r) => ({ valor: r.valor, texto: t(r.texto) })),
    },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo', extra: true },
  ];

  const filtros = [
    {
      clave: 'parcela',
      titulo: t('Parcela'),
      opciones: datos.parcelas.map((p) => ({ id: p.id, texto: p.nombre })),
      aplica: (p, id) => p.parcelaId === id,
    },
    {
      clave: 'resultado',
      titulo: t('Resultado'),
      opciones: RESULTADOS.map((r) => ({ id: r.valor, texto: t(r.texto) })),
      aplica: (p, id) => (p.resultado || 'pendiente') === id,
    },
  ];

  function resumen(lista) {
    const abiertos = lista.filter((p) => (p.resultado || 'pendiente') === 'pendiente').length;
    return (
      lista.length + ' ' + t(lista.length === 1 ? 'registro' : 'registros') + ' - ' + abiertos + ' ' + t('sin resolver')
    );
  }

  return (
    <>
      <ListaEditable
        abrirNuevo={abrirNuevo}
        inicial={inicial}
        onIr={onIr}
        tipo="plagas"
        icono="bug"
        titulo={t('Plagas y tratamientos')}
        accion={
          <Pressable
            accessibilityRole="button"
            onPress={() => setDiagnostico(true)}
            style={[estilos.botonSecundario, estilos.fila, { gap: 6, minHeight: 44, paddingHorizontal: 14 }]}
          >
            <Ionicons name="help-circle-outline" size={20} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>{t('¿Qué le pasa?')}</Text>
          </Pressable>
        }
        textoNuevo={t('Apuntar plaga')}
        tituloEditar={t('Editar plaga')}
        campos={campos}
        filtros={filtros}
        resumen={resumen}
        nuevo={(f) => ({
          parcelaId: f.parcela !== 'todas' ? f.parcela : datos.parcelas.length === 1 ? datos.parcelas[0].id : undefined,
          siembraId: '',
          fecha: hoy(),
          clase: 'plaga',
          problema: '',
          tratamiento: '',
          resultado: 'pendiente',
          notas: '',
        })}
        validar={(v) => {
          const s = siembra(v);
          if (s && s.parcelaId !== v.parcelaId)
            return { clave: 'siembraId', texto: t('Esa planta está en otra parcela') };
          return null;
        }}
        items={ordenarPorFecha(plagas)}
        renderTitulo={(p) => p.problema + (siembra(p) ? ' - ' + nombreSiembra(siembra(p)) : '')}
        renderTexto={(p) => [
          nombrePor(datos.parcelas, p.parcelaId) + ' - ' + verFecha(p.fecha),
          p.tratamiento ? t('Tratamiento') + ': ' + p.tratamiento : t('Sin tratamiento'),
        ]}
        renderDato={(p) => datoResultado(p.resultado || 'pendiente')}
      />
      {diagnostico ? (
        <Diagnostico
          onCerrar={() => setDiagnostico(false)}
          onApuntar={editable && onIr ? (valores) => onIr('plagas', true, { valores }) : null}
        />
      ) : null}
    </>
  );
}
