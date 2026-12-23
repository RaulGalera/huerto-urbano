import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { hoy, nuevoId, useDatos } from '../datos';
import { sinRegar, textoSiembra, ultimaAgua } from '../avisos';
import { metodoHabitual, tieneGoteoAuto } from '../riego';
import { ICONOS } from '../modo';
import { estadoSiembra, recordatorioSiembra, tiemposPropios } from '../cultivos';
import { nombrePor, nombreSiembra, temporadaActual } from '../util';
import { calcularRacha, mensajeRacha } from '../racha';
import { t } from '../idioma';
import { IMAGEN_FUEGO } from '../iconosCultivo';
import { estadoRiego } from './Parcelas';
import Guia from './Guia';
import { useNotificacion } from '../componentes/Notificacion';
import { useFestejo } from '../componentes/Festejo';
import CabeceraHuerto from '../componentes/CabeceraHuerto';
import Planta from '../componentes/Planta';
import BarraCrecer from '../componentes/BarraCrecer';
import { crecimiento, textoFase } from '../crecimiento';

function BotonGrande({ icono, texto, color, onPress }) {
  const est = crearEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texto}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.tarjeta,
        {
          flexBasis: '47%',
          flexGrow: 1,
          alignItems: 'flex-start',
          paddingVertical: 18,
          paddingHorizontal: 16,
          marginBottom: 0,
          borderWidth: 0,
          backgroundColor: color + '1f',
          boxShadow: undefined,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 18,
          backgroundColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icono} size={30} color={colores.blanco} />
      </View>
      <Text style={est.botonGrandeTexto}>{texto}</Text>
    </Pressable>
  );
}

function PasoPendiente({ icono, titulo, texto, boton, onPress }) {
  const est = crearEstilos();
  return (
    <View style={[estilos.tarjeta, { borderColor: colores.verde, borderStyle: 'dashed' }]}>
      <View style={[estilos.fila, { gap: 12 }]}>
        <Ionicons name={icono} size={28} color={colores.verde} />
        <View style={est.lleno}>
          <Text style={estilos.tarjetaTitulo}>{titulo}</Text>
          <Text style={[estilos.tarjetaTexto, { fontSize: tam(14) }]}>{texto}</Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" onPress={onPress} style={[estilos.boton, { marginTop: 14 }]}>
        <Text style={estilos.botonTexto}>{boton}</Text>
      </Pressable>
    </View>
  );
}

function textoPlanta(e) {
  if (!e) return t('Creciendo');
  if (e.lista) return t('Lista para cosechar');
  if (e.cosechada) return t('Ya cosechada');
  return t('Cosecha en') + ' ' + e.faltan + ' ' + t(e.faltan === 1 ? 'día' : 'días');
}

export default function Inicio({ onPerfil, onIr }) {
  const est = crearEstilos();
  const { datos, guardar, borrar } = useDatos();
  const { festejar } = useFestejo();
  const [regar, setRegar] = useState(false);
  const { notificar } = useNotificacion();
  const [guia, setGuia] = useState(false);
  const dia = hoy();
  const racha = calcularRacha(datos, dia);
  const sedientas = sinRegar(datos, dia);
  const actual = temporadaActual(datos.temporadas, dia);
  const tiempos = tiemposPropios(datos);
  const plantas = datos.siembras
    .filter((s) => (actual ? s.temporadaId === actual.id : true))
    .map((s) => ({
      s,
      e: estadoSiembra(s, datos.cosechas, dia, tiempos),
      c: crecimiento(s, datos.cosechas, dia, tiempos),
    }))
    .filter((x) => !x.e || !x.e.cosechada)
    .sort((a, b) => (a.e ? a.e.faltan : 999) - (b.e ? b.e.faltan : 999))
    .slice(0, 4);
  const regables = datos.parcelas.filter((p) => !tieneGoteoAuto(p));
  const temporada = datos.parcelas.length ? recordatorioSiembra(datos, dia) : [];

  function regadaHoy(p) {
    return datos.riegos.some((r) => r.parcelaId === p.id && r.fecha === dia);
  }

  function apuntarRiego(elegidas) {
    const parcelas = elegidas.filter((p) => !regadaHoy(p));
    setRegar(false);
    if (!parcelas.length) {
      notificar(t('El riego de hoy ya estaba apuntado.'));
      return;
    }
    const nuevos = parcelas.map((p) => ({
      id: nuevoId(),
      parcelaId: p.id,
      fecha: dia,
      litros: '',
      metodo: metodoHabitual(datos, p.id),
    }));
    nuevos.forEach((r) => guardar('riegos', r));
    festejar('riego');
    const cuales = parcelas.length === 1 ? parcelas[0].nombre : parcelas.length + ' ' + t('parcelas');
    notificar(t('¡Apuntado! Has regado') + ' ' + cuales + '.', () => nuevos.forEach((r) => borrar('riegos', r.id)));
  }

  function cosechar(s) {
    onIr('cosechas', true, { valores: { siembraId: s.id } });
  }

  function pulsarRegar() {
    if (regables.length === 1) apuntarRiego([regables[0]]);
    else if (regables.length > 1) setRegar(true);
    else onIr('riegos', true);
  }

  return (
    <ScrollView style={est.lleno} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}>
      <CabeceraHuerto onPerfil={onPerfil}>
        {datos.parcelas.length ? (
          <View style={[estilos.fila, { gap: 12, marginTop: 18 }]}>
            <View style={est.rachaIcono}>
              <Image source={IMAGEN_FUEGO} accessible={false} style={est.imagenFuego} />
            </View>
            <View style={est.lleno}>
              <Text style={est.rachaTitulo}>
                {racha.dias} {t(racha.dias === 1 ? 'día seguido' : 'días seguidos')}
              </Text>
              <Text style={est.rachaTexto}>{t(mensajeRacha(racha))}</Text>
            </View>
          </View>
        ) : null}
      </CabeceraHuerto>

      {datos.parcelas.length === 0 ? (
        <PasoPendiente
          icono="grid-outline"
          titulo={t('Primer paso: tu parcela')}
          texto={t('Dinos dónde cultivas: un bancal, unas macetas o una mesa de cultivo.')}
          boton={t('Crear mi parcela')}
          onPress={() => onIr('parcelas', true)}
        />
      ) : datos.siembras.length === 0 ? (
        <PasoPendiente
          icono={ICONOS.siembras + '-outline'}
          titulo={t('Segundo paso: qué has plantado')}
          texto={t('Apunta tu primera planta y te diremos cuándo se puede cosechar.')}
          boton={t('Apuntar una siembra')}
          onPress={() => onIr('siembras', true)}
        />
      ) : null}

      {sedientas.length > 0 ? (
        <View style={[estilos.tarjeta, { backgroundColor: colores.agua + '1a', borderColor: colores.agua + '55' }]}>
          <View style={[estilos.fila, { gap: 10 }]}>
            <Ionicons name={ICONOS.riegos} size={28} color={colores.agua} />
            <Text style={est.tarjetaTitulo}>{t('Tus plantas tienen sed')}</Text>
          </View>
          {sedientas.slice(0, 3).map((a) => (
            <View key={a.parcela.id} style={[estilos.fila, { gap: 10, marginTop: 12, flexWrap: 'wrap' }]}>
              <Text style={[est.tarjetaTexto, { flexGrow: 1, flexShrink: 1, flexBasis: tam(130) }]}>
                {a.parcela.nombre}:{' '}
                {a.dias === null ? t('todavía no la has regado') : a.dias + ' ' + t('días sin agua')}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('Ya he regado') + ' ' + a.parcela.nombre}
                onPress={() => apuntarRiego([a.parcela])}
                style={[estilos.boton, { minHeight: 48, paddingHorizontal: 16, backgroundColor: colores.agua }]}
              >
                <Text style={estilos.botonTexto}>{t('Ya he regado')}</Text>
              </Pressable>
            </View>
          ))}
          {sedientas.length > 3 ? (
            <Text style={[est.tarjetaTexto, { marginTop: 12 }]}>
              {t('Y')} {sedientas.length - 3} {t(sedientas.length === 4 ? 'parcela más' : 'parcelas más')}
            </Text>
          ) : null}
          {sedientas.length > 1 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => apuntarRiego(sedientas.map((a) => a.parcela))}
              style={[estilos.botonSecundario, { marginTop: 14 }]}
            >
              <Text style={estilos.botonSecundarioTexto}>{t('Las he regado todas')}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : datos.siembras.length > 0 ? (
        <View style={[estilos.tarjeta, estilos.fila, { gap: 10 }]}>
          <Ionicons name="happy-outline" size={28} color={colores.verde} />
          <Text style={est.avisoTexto}>{t('Tus plantas tienen agua. ¡Buen trabajo!')}</Text>
        </View>
      ) : null}

      {temporada.length > 0 ? (
        <View
          style={[estilos.tarjeta, estilos.fila, { gap: 10, backgroundColor: colores.verde + '14', borderWidth: 0 }]}
        >
          <Ionicons name={ICONOS.siembras} size={28} color={colores.verde} />
          <View style={est.lleno}>
            <Text style={est.tarjetaTitulo}>{t('Empieza la época de sembrar')}</Text>
            <Text style={[est.tarjetaTexto, { marginTop: 2 }]}>
              {t('Ya puedes sembrar')}: {textoSiembra(temporada)}.
            </Text>
          </View>
        </View>
      ) : null}

      <Text style={[estilos.subtitulo, { marginTop: 8, marginBottom: 12 }]}>{t('¿Qué quieres hacer?')}</Text>
      <View style={est.rejilla}>
        <BotonGrande icono={ICONOS.riegos} texto={t('Regar')} color={colores.agua} onPress={pulsarRegar} />
        <BotonGrande
          icono={ICONOS.siembras}
          texto={t('Sembrar')}
          color={colores.verde}
          onPress={() => onIr('siembras', true)}
        />
        <BotonGrande
          icono={ICONOS.cosechas}
          texto={t('Cosechar')}
          color={colores.terracota}
          onPress={() => onIr('cosechas', true)}
        />
        <BotonGrande
          icono={ICONOS.guia}
          texto={t('Guía de cultivos')}
          color={colores.lila}
          onPress={() => setGuia(true)}
        />
      </View>

      <Text style={[estilos.subtitulo, { marginBottom: 12 }]}>{t('Mis plantas')}</Text>
      {plantas.length === 0 ? (
        <Text style={[estilos.tarjetaTexto, { fontSize: tam(15), marginTop: 0 }]}>
          {t('Pulsa Sembrar para apuntar tu primera planta.')}
        </Text>
      ) : (
        plantas.map(({ s, e, c }) => (
          <View key={s.id} style={[estilos.tarjeta, estilos.fila, { gap: 14 }]}>
            <View style={est.marcoPlanta}>
              <Planta cultivo={s.cultivo} fase={c.fase} tamano={64} />
            </View>
            <View style={est.lleno}>
              <Text style={[estilos.tarjetaTitulo, { fontSize: tam(17) }]}>{nombreSiembra(s)}</Text>
              <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), marginTop: 2 }]}>
                {nombrePor(datos.parcelas, s.parcelaId)} - {textoPlanta(e)}
              </Text>
              <BarraCrecer avance={c.avance} />
              {e && e.lista ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('Cosechar') + ' ' + nombreSiembra(s)}
                  onPress={() => cosechar(s)}
                  style={[estilos.botonSecundario, { minHeight: 48, marginTop: 12 }]}
                >
                  <Text style={estilos.botonSecundarioTexto}>{t('Cosechar')}</Text>
                </Pressable>
              ) : c.avance !== null ? (
                <Text style={est.fase}>{t(textoFase(c.fase))}</Text>
              ) : null}
            </View>
          </View>
        ))
      )}

      {regar ? (
        <Modal
          aria-label={t('¿Qué parcela has regado?')}
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setRegar(false)}
        >
          <View style={est.fondoModal}>
            <View
              style={[
                estilos.tarjeta,
                { width: '100%', maxWidth: 440, maxHeight: '100%', alignSelf: 'center', padding: 22 },
              ]}
            >
              <Text style={[estilos.titulo, { fontSize: tam(22) }]} accessibilityRole="header">
                {t('¿Qué parcela has regado?')}
              </Text>
              <ScrollView style={{ flexGrow: 0, flexShrink: 1 }}>
                {regables.map((p) => (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    onPress={() => apuntarRiego([p])}
                    style={[
                      estilos.botonSecundario,
                      estilos.fila,
                      { gap: 10, marginBottom: 10, paddingHorizontal: 16 },
                    ]}
                  >
                    <Ionicons name={ICONOS.riegos} size={24} color={colores.agua} />
                    <View style={est.lleno}>
                      <Text style={[estilos.botonSecundarioTexto, { fontSize: tam(17) }]}>{p.nombre}</Text>
                      <Text style={est.cuandoRegada}>{estadoRiego(ultimaAgua(datos, p, dia)).texto}</Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
              {regables.every(regadaHoy) ? null : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => apuntarRiego(regables)}
                  style={[estilos.boton, { marginBottom: 6 }]}
                >
                  <Text style={estilos.botonTexto}>{t(regables.some(regadaHoy) ? 'Las que faltan' : 'Todas')}</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setRegar(false);
                  onIr('riegos', true);
                }}
                style={est.opcion}
              >
                <Text style={est.opcionTexto}>{t('Apuntar con más detalle')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setRegar(false)} style={estilos.botonSecundario}>
                <Text style={estilos.botonSecundarioTexto}>{t('Cancelar')}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
      {guia ? <Guia onCerrar={() => setGuia(false)} /> : null}
    </ScrollView>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    botonGrandeTexto: { marginTop: 14, fontSize: tam(18), fontWeight: '700', color: colores.texto },
    cuandoRegada: { fontSize: tam(13), color: colores.gris, marginTop: 2 },
    lleno: { flex: 1 },
    marcoPlanta: { borderRadius: 18, backgroundColor: colores.verdeClaro, padding: 4 },
    fase: { fontSize: tam(12), fontWeight: '700', color: colores.gris, marginTop: 4 },
    rachaIcono: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    imagenFuego: { width: 32, height: 32 },
    rachaTitulo: { fontSize: tam(19), fontWeight: '800', color: colores.heroTexto },
    rachaTexto: { fontSize: tam(13), color: colores.heroSuave, marginTop: 2 },
    avisoTexto: { flex: 1, fontSize: tam(16), color: colores.texto },
    tarjetaTitulo: { flex: 1, fontSize: tam(18), fontWeight: '700', color: colores.texto },
    tarjetaTexto: { flex: 1, fontSize: tam(15), color: colores.texto },
    rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
    fondoModal: { flex: 1, backgroundColor: colores.sombra, justifyContent: 'center', padding: 24 },
    opcion: { paddingVertical: 12, alignItems: 'center' },
    opcionTexto: { color: colores.verde, fontSize: tam(15), fontWeight: '600' },
  });
}
