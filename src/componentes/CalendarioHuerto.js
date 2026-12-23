import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import IconoCultivo from './IconoCultivo';
import { zonaDe } from '../clima';
import { estadoSiembra, nombreMes, paraSembrar, tiemposPropios, ultimosDias } from '../cultivos';
import { hoy } from '../datos';
import { colores, estilos, tam } from '../estilos';
import { nombreFicha } from '../guia';
import { t } from '../idioma';
import { fechaCorta, nombrePor, nombreSiembra } from '../util';

export default function CalendarioHuerto({ datos, siembras }) {
  const est = crearEstilos();
  const tiempos = tiemposPropios(datos);
  const listas = siembras.filter((s) => {
    const e = estadoSiembra(s, datos.cosechas, hoy(), tiempos);
    return e && e.lista;
  });
  const proximas = siembras
    .map((s) => ({ s, e: estadoSiembra(s, datos.cosechas, hoy(), tiempos) }))
    .filter((x) => x.e && !x.e.cosechada && x.e.faltan > 0 && x.e.faltan <= 14)
    .sort((a, b) => a.e.faltan - b.e.faltan);
  const mes = Number(hoy().slice(5, 7));
  const zona = zonaDe(datos.ajustes);
  const sembrarAhora = paraSembrar(mes, zona);
  const seAcaba = ultimosDias(hoy(), zona);

  return (
    <View style={[estilos.tarjeta, { marginTop: 16 }]}>
      <View style={[estilos.fila, { gap: 8, marginBottom: 4 }]}>
        <Ionicons name="calendar-outline" size={20} color={colores.verde} />
        <Text style={est.subtitulo}>{t('Calendario del huerto')}</Text>
      </View>
      {listas.length > 0 ? (
        listas.map((s) => (
          <View key={s.id} style={[estilos.fila, { gap: 6, marginTop: 8 }]}>
            <IconoCultivo cultivo={s.cultivo} tamano={30} />
            <Text style={est.textoFila}>
              {nombreSiembra(s)} ({nombrePor(datos.parcelas, s.parcelaId)}) {t('lista para cosechar')}
            </Text>
          </View>
        ))
      ) : (
        <Text style={estilos.tarjetaTexto}>{t('Ninguna siembra pendiente de cosechar.')}</Text>
      )}
      {proximas.map((x) => (
        <View key={x.s.id} style={[estilos.fila, { gap: 6, marginTop: 8 }]}>
          <IconoCultivo cultivo={x.s.cultivo} tamano={30} />
          <Text style={est.textoFila}>
            {nombreSiembra(x.s)} {t('en')} {x.e.faltan} {t(x.e.faltan === 1 ? 'día' : 'días')}
          </Text>
        </View>
      ))}
      <Text style={[estilos.etiqueta, { marginTop: 14 }]}>
        {t('Para sembrar en')} {t(nombreMes(mes))}
      </Text>
      <Text style={est.mes}>{sembrarAhora.map((k) => nombreFicha(k)).join(', ')}</Text>
      {seAcaba.length ? (
        <>
          <Text style={[estilos.etiqueta, { marginTop: 14 }]}>{t('Últimos días para sembrar')}</Text>
          <Text style={est.mes}>
            {seAcaba
              .map((x) => nombreFicha(x.clave) + ' (' + t('hasta el') + ' ' + fechaCorta(x.hasta) + ')')
              .join(', ')}
          </Text>
        </>
      ) : null}
    </View>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    subtitulo: { fontSize: tam(16), fontWeight: '600', color: colores.texto },
    textoFila: { color: colores.texto, fontSize: tam(14), flex: 1 },
    mes: { color: colores.texto, fontSize: tam(14) },
  });
}
