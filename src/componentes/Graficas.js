import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colores, estilos, tam } from '../estilos';
import { idioma, t } from '../idioma';
import { numero } from '../util';
import { euros } from '../calculos';
import {
  aguaPorMes,
  aguaPorParcela,
  beneficioPorTemporada,
  kilosPorCultivo,
  kilosPorMes,
  MESES_CORTOS,
  resumenAgua,
} from '../graficas';
import { iconoCultivo } from '../iconosCultivo';
import { ICONOS } from '../modo';
import Chips from './Chips';
import { Ionicons } from './Icono';
import IconoCultivo from './IconoCultivo';

function Barras({ filas, formato, tipo }) {
  const est = crearEstilos();
  const maximo = Math.max(...filas.map((f) => Math.abs(f.valor)), 1);
  function colorDe(f) {
    if (f.valor < 0) return colores.rojo;
    if (tipo === 'cultivo') return iconoCultivo(f.nombre).color;
    return tipo === 'agua' ? colores.agua : colores.verde;
  }
  return filas.map((f) => (
    <View
      key={f.nombre}
      style={[estilos.fila, est.separado]}
      accessible
      accessibilityLabel={f.nombre + ': ' + formato(f.valor, f)}
    >
      {tipo === 'cultivo' ? (
        <IconoCultivo cultivo={f.nombre} tamano={36} />
      ) : (
        <View style={[est.icono, { backgroundColor: colorDe(f) + '24' }]}>
          <Ionicons name={tipo === 'agua' ? ICONOS.riegos : ICONOS.temporadas} size={18} color={colorDe(f)} />
        </View>
      )}
      <View style={est.lleno}>
        <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 4 }]}>
          <Text style={est.nombre} numberOfLines={1}>
            {f.nombre}
          </Text>
          <Text style={{ fontSize: tam(13), fontWeight: '700', color: f.valor < 0 ? colores.rojo : colores.texto }}>
            {formato(f.valor, f)}
          </Text>
        </View>
        <View style={est.barraFondo}>
          <View style={[est.barra, { width: (Math.abs(f.valor) / maximo) * 100 + '%', backgroundColor: colorDe(f) }]} />
        </View>
      </View>
    </View>
  ));
}

function Columnas({ filas, color, unidad = 'kg', decimales = 1 }) {
  const est = crearEstilos();
  const maximo = Math.max(...filas.map((f) => f.valor), 1);
  const meses = MESES_CORTOS[idioma()] || MESES_CORTOS.es;
  return (
    <View style={est.columnas}>
      {filas.map((f) => (
        <View
          key={f.clave}
          style={est.columna}
          accessible
          accessibilityLabel={meses[f.mes - 1] + ': ' + numero(f.valor, decimales) + ' ' + unidad}
        >
          <Text style={est.valor}>{numero(f.valor, decimales)}</Text>
          <View
            style={{
              width: '70%',
              maxWidth: 36,
              height: Math.max((f.valor / maximo) * 100, 2),
              backgroundColor: color,
              borderTopLeftRadius: 6,
              borderTopRightRadius: 6,
            }}
          />
          <Text style={est.mes}>{meses[f.mes - 1]}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Graficas({ datos, config, temporada }) {
  const est = crearEstilos();
  const [tipo, setTipo] = useState('cultivo');
  const opciones = [
    { id: 'cultivo', texto: t('Kilos por cultivo') },
    { id: 'mes', texto: t('Kilos por mes') },
    { id: 'agua', texto: t('Agua por parcela') },
    { id: 'aguaMes', texto: t('Agua por mes') },
    { id: 'beneficio', texto: t('Beneficio por temporada') },
  ];
  let contenido;
  let vacio;
  let pie = null;
  if (tipo === 'agua' || tipo === 'aguaMes') {
    const r = resumenAgua(datos, config, temporada);
    if (r.litros > 0)
      pie =
        t('Total') +
        ': ' +
        numero(r.litros, 0) +
        ' L ' +
        t('en') +
        ' ' +
        r.riegos +
        ' ' +
        t('riegos') +
        '. ' +
        t('Coste del agua') +
        ': ' +
        euros(r.coste) +
        '.';
  }
  if (tipo === 'mes' || tipo === 'aguaMes') {
    const filas = tipo === 'mes' ? kilosPorMes(datos, temporada) : aguaPorMes(datos, temporada);
    vacio = !filas.length;
    contenido =
      tipo === 'mes' ? (
        <Columnas filas={filas} color={colores.verde} />
      ) : (
        <Columnas filas={filas} color={colores.agua} unidad="L" decimales={0} />
      );
  } else {
    const filas =
      tipo === 'cultivo'
        ? kilosPorCultivo(datos, temporada)
        : tipo === 'agua'
          ? aguaPorParcela(datos, temporada)
          : beneficioPorTemporada(datos, config);
    const formato =
      tipo === 'cultivo'
        ? (v) => numero(v) + ' kg'
        : tipo === 'agua'
          ? (v, f) => numero(v, 0) + ' L' + (f && f.porMetro !== null ? ' (' + numero(f.porMetro) + ' L/m2)' : '')
          : (v) => euros(v);
    vacio = !filas.length;
    contenido = <Barras filas={filas} formato={formato} tipo={tipo} />;
  }
  return (
    <View style={[estilos.tarjeta, { paddingBottom: 18 }]}>
      <Text style={est.titulo}>{t('Gráficas')}</Text>
      <Chips opciones={opciones} valor={tipo} onCambiar={setTipo} abajo={0} />
      {vacio ? (
        <Text style={[estilos.tarjetaTexto, { marginTop: 12 }]}>{t('Sin datos para esta gráfica.')}</Text>
      ) : (
        contenido
      )}
      {!vacio && pie ? <Text style={[estilos.tarjetaTexto, { marginTop: 12 }]}>{pie}</Text> : null}
    </View>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    separado: { marginTop: 14, gap: 12 },
    lleno: { flex: 1 },
    icono: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    barra: { height: 12, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
    nombre: { flex: 1, fontSize: tam(13), color: colores.texto },
    barraFondo: { height: 12, backgroundColor: colores.grisClaro, borderRadius: 4, overflow: 'hidden' },
    columnas: { flexDirection: 'row', alignItems: 'flex-end', height: 150, marginTop: 14, gap: 6 },
    columna: { flex: 1, alignItems: 'center' },
    valor: { fontSize: tam(11), color: colores.texto, marginBottom: 4 },
    mes: { fontSize: tam(11), color: colores.gris, marginTop: 4 },
    titulo: { fontSize: tam(16), fontWeight: '600', color: colores.texto, marginBottom: 10 },
  });
}
