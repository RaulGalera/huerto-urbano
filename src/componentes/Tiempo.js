import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam } from '../estilos';
import { CIUDAD_POR_DEFECTO, consejoRiego, describirCodigo, lluviaReciente } from '../tiempo';
import { numero, verFecha } from '../util';
import { ubicacionActual } from '../ubicacion';
import { t } from '../idioma';
import { tiempoGuardado } from '../useTiempo';

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function nombreDia(fecha, i) {
  if (i === 0) return t('Hoy');
  if (i === 1) return t('Mañana');
  return t(DIAS[new Date(fecha + 'T12:00:00').getDay()]);
}

function textoConsejo(c) {
  if (c.tipo === 'lluvia')
    return t('Van a caer unos') + ' ' + c.mm + ' ' + t('mm en dos días. Puedes saltarte el riego.');
  return t(c.texto);
}

function redondear(n) {
  return Math.round(n);
}

export default function Tiempo({ ciudad, onUbicacion, onLluvias }) {
  const est = crearEstilos();
  const lugar = ciudad || CIUDAD_POR_DEFECTO;
  const [estado, setEstado] = useState({ cargando: true });
  const [avisoGps, setAvisoGps] = useState('');

  function usarGps() {
    setAvisoGps(t('Buscando tu ubicación...'));
    ubicacionActual()
      .then((u) => {
        setAvisoGps('');
        if (onUbicacion) onUbicacion(u);
      })
      .catch(() => setAvisoGps(t('No se pudo usar el GPS. Revisa el permiso de ubicación.')));
  }

  const cargar = useCallback(
    (otraVez) => {
      setEstado({ cargando: true });
      tiempoGuardado(lugar.latitud, lugar.longitud, { otraVez })
        .then((r) => setEstado({ tiempo: r }))
        .catch(() => setEstado({ error: true }));
    },
    [lugar.latitud, lugar.longitud],
  );

  useEffect(() => {
    cargar(false);
  }, [cargar]);

  const avisarLluvias = useEffectEvent((lluvias) => {
    if (onLluvias) onLluvias(lluvias);
  });

  useEffect(() => {
    if (estado.tiempo) avisarLluvias(estado.tiempo.lluvias);
  }, [estado.tiempo]);

  const consejo = estado.tiempo ? consejoRiego(estado.tiempo.dias) : null;
  const lluvia = estado.tiempo ? lluviaReciente(estado.tiempo.lluvias) : null;
  const colorConsejo =
    consejo && consejo.tipo === 'lluvia'
      ? colores.verde
      : consejo && consejo.tipo !== 'normal'
        ? colores.naranja
        : colores.gris;

  return (
    <View style={[estilos.tarjeta, { marginTop: 16 }]}>
      <View style={[estilos.fila, { justifyContent: 'space-between' }]}>
        <View style={[estilos.fila, { gap: 8, flex: 1 }]}>
          <Ionicons name="partly-sunny-outline" size={20} color={colores.verde} />
          <Text style={est.titulo} numberOfLines={1}>
            {t('Tiempo en') + ' ' + lugar.nombre + (lugar.gps ? ' (GPS)' : '')}
          </Text>
        </View>
        <Pressable
          onPress={() => cargar(true)}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="button"
          accessibilityLabel={t('Actualizar el tiempo')}
        >
          <Ionicons name="refresh" size={22} color={colores.gris} />
        </Pressable>
      </View>
      {!ciudad ? (
        <>
          <Pressable
            style={[estilos.fila, { gap: 6, minHeight: 44, alignSelf: 'flex-start' }]}
            onPress={usarGps}
            accessibilityRole="button"
          >
            <Ionicons name="navigate-outline" size={18} color={colores.verde} />
            <Text style={est.enlace}>{t('Usar mi ubicación (GPS)')}</Text>
          </Pressable>
          {avisoGps ? (
            <Text role="status" aria-live="polite" style={[estilos.tarjetaTexto, { marginTop: 6 }]}>
              {avisoGps}
            </Text>
          ) : null}
        </>
      ) : null}

      {estado.cargando ? <ActivityIndicator color={colores.verde} style={est.bloque} /> : null}
      {estado.error ? (
        <Text style={[estilos.tarjetaTexto, { color: colores.rojo }]}>
          {t('No se pudo cargar el tiempo. Revisa la conexión.')}
        </Text>
      ) : null}

      {estado.tiempo ? (
        <>
          <View style={[estilos.fila, { gap: 10, marginTop: 12 }]}>
            <Ionicons name={describirCodigo(estado.tiempo.actual.codigo).icono} size={36} color={colores.verde} />
            <View>
              <Text style={est.temperatura}>{Math.round(estado.tiempo.actual.temperatura)} °C</Text>
              <Text style={estilos.tarjetaTexto}>
                {t('Ahora:')} {t(describirCodigo(estado.tiempo.actual.codigo).texto)}
              </Text>
            </View>
          </View>
          <View style={est.dias}>
            {estado.tiempo.dias.map((d, i) => {
              const c = describirCodigo(d.codigo);
              return (
                <View key={d.fecha} style={est.dia}>
                  <Text style={est.diaNombre}>{nombreDia(d.fecha, i)}</Text>
                  <Ionicons name={c.icono} size={26} color={colores.verde} style={est.diaIcono} />
                  <Text style={est.diaTexto}>
                    {redondear(d.maxima)} / {redondear(d.minima)} °C
                  </Text>
                  <View style={[estilos.fila, { gap: 2, marginTop: 4 }]}>
                    <Ionicons name="water-outline" size={12} color={colores.gris} />
                    <Text style={est.diaLluvia}>
                      {d.lluvia.toFixed(1).replace('.', ',')} mm
                      {d.probabilidad === null ? '' : ' - ' + d.probabilidad + '%'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
          <View style={[estilos.fila, { gap: 6, marginTop: 12 }]}>
            <Ionicons
              name={consejo.tipo === 'lluvia' ? 'umbrella-outline' : 'information-circle-outline'}
              size={18}
              color={colorConsejo}
            />
            <Text style={est.textoFila}>{textoConsejo(consejo)}</Text>
          </View>
          {lluvia ? (
            <View style={[estilos.fila, { gap: 6, marginTop: 8 }]}>
              <Ionicons name="water-outline" size={18} color={colores.verde} />
              <Text style={est.textoFila}>
                {t('El')} {verFecha(lluvia.fecha)} {t('cayeron')} {numero(lluvia.mm, 1)} mm.{' '}
                {t('Cuenta como riego en las parcelas al aire libre.')}
              </Text>
            </View>
          ) : null}
          <Text style={[estilos.tarjetaTexto, { fontSize: tam(11), marginTop: 10 }]}>
            {t('Datos:')} {estado.tiempo.modelo} {t('vía')} Open-Meteo
          </Text>
        </>
      ) : null}
    </View>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    titulo: { fontSize: tam(16), fontWeight: '600', color: colores.texto },
    enlace: { fontSize: tam(13), color: colores.verde, fontWeight: '600' },
    bloque: { marginTop: 12 },
    temperatura: { fontSize: tam(26), fontWeight: '700', color: colores.texto },
    dias: { flexDirection: 'row', marginTop: 12, gap: 6 },
    dia: { flex: 1, alignItems: 'center', backgroundColor: colores.fondo, borderRadius: 8, paddingVertical: 10 },
    diaNombre: { fontSize: tam(12), fontWeight: '600', color: colores.texto },
    diaIcono: { marginVertical: 4 },
    diaTexto: { fontSize: tam(13), color: colores.texto },
    diaLluvia: { fontSize: tam(11), color: colores.gris },
    textoFila: { flex: 1, fontSize: tam(14), color: colores.texto },
  });
}
