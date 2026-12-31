import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { compararVariedades } from '../compararVariedades';
import { hoy } from '../datos';
import { colores, estilos, tam, porTema } from '../estilos';
import { iconoCultivo } from '../iconosCultivo';
import { t } from '../idioma';
import { numero, verKilos } from '../util';
import Chips from './Chips';
import IconoCultivo from './IconoCultivo';

function detalle(v) {
  const partes = [
    v.veces + ' ' + t(v.veces === 1 ? 'siembra' : 'siembras'),
    verKilos(v.kilos),
    v.dias === null
      ? ''
      : v.dias + ' ' + t(v.dias === 1 ? 'día hasta la primera cosecha' : 'días hasta la primera cosecha'),
    v.plagas ? v.plagas + ' ' + t(v.plagas === 1 ? 'problema' : 'problemas') : '',
  ];
  return partes.filter(Boolean).join(' - ');
}

function Variedad({ v, maximo, color, mejor }) {
  const est = crearEstilos();
  const valor = v.porPlanta === null ? t('Sin número de plantas') : numero(v.porPlanta, 2) + ' ' + t('kg por planta');
  return (
    <View
      accessible
      accessibilityLabel={[
        v.nombre,
        mejor ? t('La que más te da') : '',
        valor,
        detalle(v),
        v.enCurso ? t('Todavía puede dar más.') : '',
      ]
        .filter(Boolean)
        .join(', ')}
      style={est.variedad}
    >
      <View style={[estilos.fila, est.cabecera]}>
        <Text style={est.nombre}>{v.nombre}</Text>
        <Text style={est.valor}>{valor}</Text>
      </View>
      {v.porPlanta === null ? null : (
        <View style={est.fondo}>
          <View style={[est.barra, { width: (v.porPlanta / maximo) * 100 + '%', backgroundColor: color }]} />
        </View>
      )}
      {mejor ? <Text style={est.mejor}>{t('La que más te da')}</Text> : null}
      <Text style={est.detalle}>{detalle(v)}</Text>
      {v.enCurso ? <Text style={est.detalle}>{t('Todavía puede dar más.')}</Text> : null}
    </View>
  );
}

export default function CompararVariedades({ datos }) {
  const est = crearEstilos();
  const [elegido, setElegido] = useState(null);
  const lista = compararVariedades(datos, hoy());
  if (!lista.length) return null;
  const actual = lista.find((x) => x.clave === elegido) || lista[0];
  const maximo = Math.max(...actual.variedades.map((v) => v.porPlanta || 0)) || 1;
  return (
    <View style={[estilos.tarjeta, est.tarjeta]}>
      <View style={[estilos.fila, est.titular]}>
        <IconoCultivo cultivo={actual.cultivo} tamano={30} />
        <Text style={est.titulo} accessibilityRole="header">
          {t('Tus variedades, frente a frente')}
        </Text>
      </View>
      {lista.length > 1 ? (
        <Chips
          abajo={0}
          opciones={lista.map((x) => ({ id: x.clave, texto: x.cultivo }))}
          valor={actual.clave}
          onCambiar={setElegido}
        />
      ) : (
        <Text style={est.detalle}>{actual.cultivo}</Text>
      )}
      {actual.variedades.map((v) => (
        <Variedad
          key={v.clave}
          v={v}
          maximo={maximo}
          color={iconoCultivo(actual.cultivo).color}
          mejor={v.clave === actual.mejor}
        />
      ))}
      <Text style={est.pie}>{t('Cuentan las siembras de todas las temporadas que ya han dado cosecha.')}</Text>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    tarjeta: { paddingBottom: 18 },
    titular: { gap: 8, marginBottom: 8 },
    titulo: { flex: 1, fontSize: tam(16), fontWeight: '600', color: colores.texto },
    variedad: { marginTop: 14 },
    cabecera: { justifyContent: 'space-between', gap: 12, marginBottom: 4 },
    nombre: { flex: 1, fontSize: tam(14), fontWeight: '600', color: colores.texto },
    valor: { fontSize: tam(13), fontWeight: '700', color: colores.texto },
    fondo: { height: 12, backgroundColor: colores.grisClaro, borderRadius: 4, overflow: 'hidden' },
    barra: { height: 12, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
    mejor: { fontSize: tam(13), fontWeight: '700', color: colores.verde, marginTop: 6 },
    detalle: { fontSize: tam(13), color: colores.gris, marginTop: 4 },
    pie: { fontSize: tam(12), color: colores.gris, marginTop: 14 },
  }),
);
