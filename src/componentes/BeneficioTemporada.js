import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { calcularBeneficio, euros, REPARTO, textoSinLitros } from '../calculos';
import { useCuenta } from '../cuenta';
import { hoy } from '../datos';
import { colores, estilos, tam, porTema } from '../estilos';
import { t } from '../idioma';
import { htmlBalance } from '../informe';
import { descargarPdf, nombrePdf } from '../pdf';
import { numero } from '../util';

function Linea({ texto, valor, color, negrita }) {
  return (
    <View style={[estilos.fila, { justifyContent: 'space-between', gap: 12, marginTop: 8 }]}>
      <Text style={{ flex: 1, fontSize: tam(14), color: colores.texto, fontWeight: negrita ? '700' : '400' }}>
        {texto}
      </Text>
      <Text style={{ fontSize: tam(14), color: color || colores.texto, fontWeight: negrita ? '700' : '600' }}>
        {valor}
      </Text>
    </View>
  );
}

export default function BeneficioTemporada({ datos, config, temporada }) {
  const est = crearEstilos();
  const { usuario, esAdmin } = useCuenta();
  const cuentas = calcularBeneficio(datos, config, temporada);
  const [detalle, setDetalle] = useState(false);
  const hayDetalle = cuentas.porParcela.length > 0 || cuentas.porCultivo.length > 0;

  async function pdf() {
    try {
      const html = htmlBalance(datos, config, temporada, usuario ? usuario.nombre : '', hoy());
      await descargarPdf(html, nombrePdf(t('Balance') + ' ' + temporada.nombre, hoy()));
    } catch (e) {
      Alert.alert(t('No se pudo crear el PDF'), String((e && e.message) || e));
    }
  }

  return (
    <View style={[estilos.tarjeta, { paddingBottom: 18 }]}>
      <View style={[estilos.fila, { gap: 8, marginBottom: 4 }]}>
        <Ionicons name="cash-outline" size={20} color={colores.verde} />
        <Text style={est.subtituloFila}>{t('Beneficio de la temporada')}</Text>
        <Pressable
          onPress={pdf}
          style={[estilos.fila, { gap: 4, minHeight: 44, minWidth: 44, justifyContent: 'flex-end' }]}
          accessibilityRole="button"
          accessibilityLabel={t('Descargar PDF')}
        >
          <Ionicons name="download-outline" size={18} color={colores.verde} />
          <Text style={est.enlace}>PDF</Text>
        </Pressable>
      </View>
      {cuentas.ventas > 0 ? <Linea texto={t('Ventas')} valor={euros(cuentas.ventas)} color={colores.verde} /> : null}
      <Linea
        texto={t('Ahorro por consumo propio (precio de mercado)')}
        valor={euros(cuentas.ahorro)}
        color={colores.verde}
      />
      <Linea
        texto={t('Agua') + ' (' + numero(cuentas.litros, 0) + ' L)'}
        valor={euros(-cuentas.agua)}
        color={colores.rojo}
      />
      {cuentas.sinLitros ? (
        <Text style={[estilos.tarjetaTexto, { marginTop: 2 }]}>{textoSinLitros(cuentas.sinLitros)}</Text>
      ) : null}
      <Linea texto={t('Gastos de las parcelas')} valor={euros(-cuentas.gastos)} color={colores.rojo} />
      {cuentas.impuestos > 0 ? (
        <Linea texto={t('Impuestos sobre las ventas')} valor={euros(-cuentas.impuestos)} color={colores.rojo} />
      ) : null}
      <View style={est.separador} />
      <Linea
        texto={t('Beneficio')}
        valor={euros(cuentas.beneficio)}
        color={cuentas.beneficio >= 0 ? colores.verde : colores.rojo}
        negrita
      />
      {hayDetalle ? (
        <Pressable
          accessibilityRole="button"
          aria-expanded={detalle}
          onPress={() => setDetalle(!detalle)}
          style={[estilos.fila, { gap: 6, minHeight: 44, marginTop: 6, alignSelf: 'flex-start', paddingRight: 12 }]}
        >
          <Ionicons name={detalle ? 'chevron-up' : 'chevron-down'} size={18} color={colores.verde} />
          <Text style={est.enlace}>{t(detalle ? 'Ocultar el detalle' : 'Ver por parcela y por cultivo')}</Text>
        </Pressable>
      ) : null}
      {detalle && cuentas.porParcela.length > 0 ? (
        <View style={est.bloque}>
          <Text style={[estilos.etiqueta, { marginTop: 0 }]}>{t('Por parcela')}</Text>
          {cuentas.porParcela.map((x) => (
            <Linea
              key={x.parcela.id}
              texto={x.parcela.nombre}
              valor={euros(x.beneficio)}
              color={x.beneficio >= 0 ? colores.verde : colores.rojo}
            />
          ))}
        </View>
      ) : null}
      {detalle && cuentas.porCultivo.length > 0 ? (
        <View style={est.bloque}>
          <Text style={[estilos.etiqueta, { marginTop: 0 }]}>{t('Por cultivo')}</Text>
          {cuentas.porCultivo.map((x) => (
            <Linea
              key={x.clave}
              texto={x.nombre}
              valor={euros(x.beneficio)}
              color={x.beneficio >= 0 ? colores.verde : colores.rojo}
            />
          ))}
          {cuentas.sinSiembras > 0 ? (
            <Linea texto={t('Parcelas sin siembras')} valor={euros(-cuentas.sinSiembras)} color={colores.rojo} />
          ) : null}
          <Text style={[estilos.tarjetaTexto, { marginTop: 10 }]}>{t(REPARTO)}</Text>
        </View>
      ) : null}
      {cuentas.sinPrecio.length > 0 ? (
        <Text style={[estilos.tarjetaTexto, { color: colores.naranja, marginTop: 12 }]}>
          {t('Sin precio de mercado:')} {cuentas.sinPrecio.join(', ')}.{' '}
          {t(esAdmin ? 'Añádelo en el modo admin.' : 'Pide al administrador que lo añada.')}
        </Text>
      ) : null}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    subtituloFila: { fontSize: tam(16), fontWeight: '600', color: colores.texto, flex: 1 },
    enlace: { color: colores.verde, fontSize: tam(13), fontWeight: '600' },
    separador: { height: 1, backgroundColor: colores.borde, marginTop: 10 },
    bloque: { marginTop: 8, marginBottom: 6 },
  }),
);
