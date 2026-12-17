import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useDatos } from '../datos';
import Chips from '../componentes/Chips';
import { t } from '../idioma';
import { estadoHumedad, haceCuanto, minimoDe, REGIONES_TUYA, textoLectura, tieneDispositivos } from '../iot';

function hora(iso) {
  const d = new Date(iso);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function Boton({ icono, texto, onPress, desactivado, peligro }) {
  const color = peligro ? colores.rojo : colores.verde;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={desactivado}
      onPress={onPress}
      style={[
        estilos.botonSecundario,
        estilos.fila,
        { gap: 8, marginTop: 10, opacity: desactivado ? 0.5 : 1 },
        peligro ? { borderColor: colores.rojo } : null,
      ]}
    >
      <Ionicons name={icono} size={18} color={color} />
      <Text style={[estilos.botonSecundarioTexto, { color }]}>{texto}</Text>
    </Pressable>
  );
}

function Historial({ puntos, minimo }) {
  const ultimos = (puntos || []).slice(-36);
  if (ultimos.length < 2) return null;
  return (
    <View
      accessible
      accessibilityLabel={t('Humedad de las últimas lecturas')}
      style={[estilos.fila, { alignItems: 'flex-end', gap: 2, height: 40, marginTop: 10 }]}
    >
      {ultimos.map(([fecha, h]) => (
        <View
          key={fecha}
          style={{
            flex: 1,
            height: Math.max(2, (h / 100) * 40),
            borderRadius: 2,
            backgroundColor: h < minimo ? colores.rojo : colores.verde,
            opacity: 0.8,
          }}
        />
      ))}
    </View>
  );
}

function Conectar({ iot }) {
  const [modo, setModo] = useState('tuya');
  const [region, setRegion] = useState('eu');
  const [accessId, setAccessId] = useState('');
  const [secreto, setSecreto] = useState('');
  const tuya = modo === 'tuya';
  const sinClave = tuya && !iot.info.tuyaDisponible;

  async function conectar() {
    const r = await iot.conectar(tuya ? { modo, region, accessId, accessSecret: secreto } : { modo });
    if (r) setSecreto('');
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Conectar sensores')}
      </Text>
      <Text style={estilos.tarjetaTexto}>
        {t(
          'Si tienes sensores de humedad o válvulas de riego en Tuya Smart o Smart Life, la app puede leerlos cada 10 minutos y regar por ti. Si no tienes, prueba el modo demostración.',
        )}
      </Text>
      <View style={{ marginTop: 12 }}>
        <Chips
          opciones={[
            { id: 'tuya', texto: 'Tuya Cloud' },
            { id: 'demo', texto: t('Modo demostración') },
          ]}
          valor={modo}
          onCambiar={setModo}
        />
      </View>
      {tuya ? (
        <>
          <Text style={estilos.tarjetaTexto}>
            {t(
              'Crea un proyecto en platform.tuya.com (Cloud > Development), vincula tu cuenta de la app Smart Life o Tuya Smart y copia aquí su Access ID y Access Secret. El secreto se guarda cifrado en el servidor y no vuelve a salir de él.',
            )}
          </Text>
          {sinClave ? (
            <Text style={{ color: colores.rojo, marginTop: 8 }}>
              {t('El servidor todavía no tiene activada la conexión con Tuya. Usa el modo demostración.')}
            </Text>
          ) : null}
          <Text style={estilos.etiqueta}>{t('Centro de datos')}</Text>
          <Chips
            opciones={REGIONES_TUYA.map((r) => ({ id: r.id, texto: t(r.texto) }))}
            valor={region}
            onCambiar={setRegion}
          />
          <Text style={estilos.etiqueta}>{t('ID de acceso (Access ID)')}</Text>
          <TextInput
            style={estilos.input}
            value={accessId}
            onChangeText={setAccessId}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel={t('ID de acceso (Access ID)')}
          />
          <Text style={estilos.etiqueta}>{t('Clave secreta (Access Secret)')}</Text>
          <TextInput
            style={estilos.input}
            value={secreto}
            onChangeText={setSecreto}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            accessibilityLabel={t('Clave secreta (Access Secret)')}
          />
        </>
      ) : (
        <Text style={estilos.tarjetaTexto}>
          {t(
            'Los sensores se simulan en el servidor: la humedad baja con las horas y sube al abrir la válvula. Sirve para probar todo sin tener hardware.',
          )}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={iot.ocupado || sinClave || (tuya && (!accessId.trim() || !secreto.trim()))}
        style={[
          estilos.boton,
          { marginTop: 14 },
          iot.ocupado || sinClave || (tuya && (!accessId.trim() || !secreto.trim())) ? { opacity: 0.5 } : null,
        ]}
        onPress={conectar}
      >
        <Text style={estilos.botonTexto}>{t(tuya ? 'Conectar con Tuya' : 'Activar modo demostración')}</Text>
      </Pressable>
    </View>
  );
}

function TarjetaParcela({ parcela, lectura, iot, onRiego }) {
  const minimo = minimoDe(parcela);
  const estado = estadoHumedad(lectura, minimo);
  const abierta = lectura && lectura.valvula === 'abierta';
  const minutos = Number(parcela.riegoMinutos) || 10;

  async function regar() {
    const riego = await iot.regar(parcela.id);
    if (riego) onRiego(riego);
  }

  return (
    <View style={estilos.tarjeta}>
      <View style={[estilos.fila, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
        <Text style={[estilos.tarjetaTitulo, { flex: 1 }]} accessibilityRole="header">
          {parcela.nombre}
        </Text>
        {estado ? (
          <View style={[estilos.fila, { gap: 4 }]}>
            <Ionicons name={estado.icono} size={14} color={estado.color} />
            <Text style={{ fontSize: tam(12), fontWeight: '600', color: estado.color }}>{estado.texto}</Text>
          </View>
        ) : null}
      </View>
      {lectura ? (
        <>
          {textoLectura(lectura) ? <Text style={estilos.tarjetaTexto}>{textoLectura(lectura)}</Text> : null}
          {lectura.error ? (
            <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 4 }}>
              {lectura.error}
            </Text>
          ) : null}
          <Text style={estilos.tarjetaTexto}>
            {t('Última lectura')}: {haceCuanto(lectura.fecha)}
          </Text>
          <Historial puntos={lectura.historial} minimo={minimo} />
        </>
      ) : (
        <Text style={estilos.tarjetaTexto}>{t('Todavía no hay lecturas. Pulsa «Leer ahora».')}</Text>
      )}
      <Text style={estilos.tarjetaTexto}>
        {[
          parcela.sensor ? t('Sensor') + ': ' + parcela.sensor : '',
          parcela.valvula ? t('Válvula') + ': ' + parcela.valvula : '',
          t('Riega por debajo de') + ' ' + minimo + ' %',
          parcela.riegoAuto === 'si' ? t('riego automático activado') : '',
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
      {parcela.valvula ? (
        abierta ? (
          <>
            <Text style={{ color: colores.verde, marginTop: 8, fontWeight: '600' }}>
              {t('Válvula abierta')}
              {lectura.hasta ? ' ' + t('hasta las') + ' ' + hora(lectura.hasta) : ''}
            </Text>
            <Boton
              icono="stop-circle-outline"
              texto={t('Cerrar válvula')}
              peligro
              desactivado={iot.ocupado}
              onPress={() => iot.cerrar(parcela.id)}
            />
          </>
        ) : (
          <Boton
            icono="water-outline"
            texto={t('Regar') + ' ' + minutos + ' min'}
            desactivado={iot.ocupado}
            onPress={regar}
          />
        )
      ) : null}
    </View>
  );
}

export default function Sensores({ iot, onCerrar }) {
  const { datos, guardar } = useDatos();
  const info = iot.info;
  const conDispositivos = datos.parcelas.filter(tieneDispositivos).sort((a, b) => a.nombre.localeCompare(b.nombre));

  return (
    <Modal aria-label={t('Sensores y riego')} visible animationType="none" onRequestClose={onCerrar}>
      <ScrollView
        style={{ flex: 1, backgroundColor: colores.fondo }}
        contentContainerStyle={{ width: '100%', maxWidth: 900, alignSelf: 'center', padding: 16, paddingTop: 48 }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onCerrar}
          hitSlop={10}
          style={[estilos.fila, { marginBottom: 8, alignSelf: 'flex-start' }]}
        >
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={{ color: colores.verde, fontSize: tam(14) }}>{t('Volver')}</Text>
        </Pressable>
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Sensores y riego')}
        </Text>
        {iot.error ? (
          <Text accessibilityRole="alert" style={{ color: colores.rojo, marginBottom: 10 }}>
            {iot.error}
          </Text>
        ) : null}
        {!iot.disponible ? (
          <View style={estilos.tarjeta}>
            <Text style={estilos.tarjetaTexto}>
              {t('Los sensores se conectan a través del servidor, así que necesitas entrar con una cuenta en la nube.')}
            </Text>
          </View>
        ) : !info ? (
          iot.ocupado ? (
            <ActivityIndicator color={colores.verde} size="large" style={{ marginTop: 30 }} />
          ) : (
            <Boton icono="refresh" texto={t('Reintentar')} onPress={iot.recargar} />
          )
        ) : !info.modo ? (
          <Conectar iot={iot} />
        ) : (
          <>
            <View style={estilos.tarjeta}>
              <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
                {info.modo === 'demo' ? t('Modo demostración') : 'Tuya Cloud'}
              </Text>
              <Text style={estilos.tarjetaTexto}>
                {info.modo === 'demo'
                  ? t('Los datos de los sensores son simulados.')
                  : t('Conectado') +
                    ' · ' +
                    t((REGIONES_TUYA.find((r) => r.id === info.region) || { texto: info.region }).texto) +
                    ' · ' +
                    info.accessId}
              </Text>
              <Text style={estilos.tarjetaTexto}>
                {t('El servidor lee los sensores cada 10 minutos y, si lo activas en la parcela, riega solo.')}
              </Text>
              <View style={[estilos.fila, { gap: 10, flexWrap: 'wrap' }]}>
                <Boton icono="refresh" texto={t('Leer ahora')} desactivado={iot.ocupado} onPress={iot.leer} />
                <Boton
                  icono="unlink-outline"
                  texto={t('Desconectar')}
                  peligro
                  desactivado={iot.ocupado}
                  onPress={iot.desconectar}
                />
              </View>
            </View>
            {conDispositivos.length ? (
              conDispositivos.map((p) => (
                <TarjetaParcela
                  key={p.id}
                  parcela={p}
                  lectura={info.lecturas[p.id]}
                  iot={iot}
                  onRiego={(r) => guardar('riegos', r)}
                />
              ))
            ) : (
              <View style={estilos.tarjeta}>
                <Text style={estilos.tarjetaTexto}>
                  {t(
                    'Ninguna parcela tiene dispositivos todavía. Edita una parcela y escribe el ID del sensor o de la válvula (en el modo demostración vale cualquier nombre, por ejemplo «sensor1»).',
                  )}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </Modal>
  );
}
