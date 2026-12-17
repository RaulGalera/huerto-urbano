import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, fuentes, tam } from '../estilos';
import { hoy, useDatos } from '../datos';
import { useCuenta } from '../cuenta';
import { sinRegar, textoSiembra } from '../avisos';
import { tieneGoteoAuto } from '../riego';
import { ICONOS } from '../modo';
import { estadoSiembra, recordatorioSiembra } from '../cultivos';
import { fechaLarga, nombrePor, temporadaActual } from '../util';
import { calcularRacha, mensajeRacha } from '../racha';
import { t } from '../idioma';
import IconoCultivo from '../componentes/IconoCultivo';
import { IMAGEN_FUEGO } from '../iconosCultivo';
import Guia from './Guia';
import FotoPerfil from '../componentes/FotoPerfil';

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
  const { datos, guardar } = useDatos();
  const { usuario, esAdmin } = useCuenta();
  const [regar, setRegar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [guia, setGuia] = useState(false);
  const dia = hoy();
  const racha = calcularRacha(datos, dia);
  const sedientas = sinRegar(datos, dia);
  const actual = temporadaActual(datos.temporadas, dia);
  const plantas = datos.siembras
    .filter((s) => (actual ? s.temporadaId === actual.id : true))
    .map((s) => ({ s, e: estadoSiembra(s, datos.cosechas, dia) }))
    .filter((x) => !x.e || !x.e.cosechada)
    .sort((a, b) => (a.e ? a.e.faltan : 999) - (b.e ? b.e.faltan : 999))
    .slice(0, 4);
  const regables = datos.parcelas.filter((p) => !tieneGoteoAuto(p));
  const temporada = datos.parcelas.length ? recordatorioSiembra(datos, dia) : [];

  function apuntarRiego(parcela) {
    guardar('riegos', { parcelaId: parcela.id, fecha: dia, litros: '', metodo: 'Manguera' });
    setRegar(false);
    setAviso(t('¡Apuntado! Has regado') + ' ' + parcela.nombre + '.');
  }

  function pulsarRegar() {
    if (regables.length === 1) apuntarRiego(regables[0]);
    else if (regables.length > 1) setRegar(true);
    else onIr('riegos', true);
  }

  return (
    <ScrollView style={est.lleno} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}>
      <View style={est.cabecera}>
        <View style={est.circuloGrande} />
        <View style={est.circuloPequeno} />
        <View style={[estilos.fila, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
          <View style={est.lleno}>
            <Text style={est.fecha}>{fechaLarga(dia)}</Text>
            <Text style={est.saludoTitulo} accessibilityRole="header" aria-level={1}>
              {t('Mi huerto')}
            </Text>
            <Text style={est.saludo}>
              {t('Hola,')} {usuario ? usuario.nombre : ''}
            </Text>
          </View>
          <Pressable
            onPress={onPerfil}
            hitSlop={10}
            style={[estilos.fila, { gap: 6 }]}
            accessibilityRole="button"
            accessibilityLabel={esAdmin ? 'ADMIN, ' + t('Mi cuenta') : t('Mi cuenta')}
          >
            {esAdmin ? (
              <View style={est.etiquetaAdmin}>
                <Text style={est.etiquetaAdminTexto}>ADMIN</Text>
              </View>
            ) : null}
            <View style={est.marcoFoto}>
              <FotoPerfil tamano={40} color={colores.heroTexto} />
            </View>
          </Pressable>
        </View>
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
        {actual ? (
          <View style={est.rachaMejor}>
            <Text style={est.rachaMejorTexto}>
              {t('Temporada')}: {actual.nombre}
            </Text>
          </View>
        ) : null}
      </View>

      {aviso ? (
        <View
          accessibilityLiveRegion="polite"
          style={[estilos.tarjeta, estilos.fila, { gap: 10, backgroundColor: colores.verdeClaro, borderWidth: 0 }]}
        >
          <Ionicons name="checkmark-circle" size={26} color={colores.verde} />
          <Text style={est.avisoTexto}>{aviso}</Text>
        </View>
      ) : null}

      {datos.parcelas.length === 0 ? (
        <PasoPendiente
          icono="grid-outline"
          titulo={t('Primer paso: tu parcela')}
          texto={t('Dinos dónde cultivas: un bancal, unas macetas o una mesa de cultivo.')}
          boton={t('Crear mi parcela')}
          onPress={() => onIr('parcelas', true)}
        />
      ) : datos.temporadas.length === 0 ? (
        <PasoPendiente
          icono="calendar-outline"
          titulo={t('Segundo paso: la temporada')}
          texto={t('Crea la temporada para poder apuntar lo que siembras.')}
          boton={t('Crear la temporada')}
          onPress={() => onIr('temporadas', true)}
        />
      ) : null}

      {sedientas.length > 0 ? (
        <View style={[estilos.tarjeta, { backgroundColor: colores.agua + '1a', borderColor: colores.agua + '55' }]}>
          <View style={[estilos.fila, { gap: 10 }]}>
            <Ionicons name={ICONOS.riegos} size={28} color={colores.agua} />
            <Text style={est.tarjetaTitulo}>{t('Tus plantas tienen sed')}</Text>
          </View>
          {sedientas.slice(0, 3).map((a) => (
            <View key={a.parcela.id} style={[estilos.fila, { gap: 10, marginTop: 12 }]}>
              <Text style={est.tarjetaTexto}>
                {a.parcela.nombre}:{' '}
                {a.dias === null ? t('todavía no la has regado') : a.dias + ' ' + t('días sin agua')}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('Ya he regado') + ' ' + a.parcela.nombre}
                onPress={() => apuntarRiego(a.parcela)}
                style={[estilos.boton, { minHeight: 48, paddingHorizontal: 16, backgroundColor: colores.agua }]}
              >
                <Text style={estilos.botonTexto}>{t('Ya he regado')}</Text>
              </Pressable>
            </View>
          ))}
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
        plantas.map(({ s, e }) => (
          <View key={s.id} style={[estilos.tarjeta, estilos.fila, { gap: 14 }]}>
            <IconoCultivo cultivo={s.cultivo} tamano={48} />
            <View style={est.lleno}>
              <Text style={[estilos.tarjetaTitulo, { fontSize: tam(17) }]}>{s.cultivo}</Text>
              <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), marginTop: 2 }]}>
                {nombrePor(datos.parcelas, s.parcelaId)} - {textoPlanta(e)}
              </Text>
            </View>
            {e && e.lista ? <Ionicons name="checkmark-circle" size={26} color={colores.verde} /> : null}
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
            <View style={[estilos.tarjeta, { width: '100%', maxWidth: 440, alignSelf: 'center', padding: 22 }]}>
              <Text style={[estilos.titulo, { fontSize: tam(22) }]} accessibilityRole="header">
                {t('¿Qué parcela has regado?')}
              </Text>
              {regables.map((p) => (
                <Pressable
                  key={p.id}
                  accessibilityRole="button"
                  onPress={() => apuntarRiego(p)}
                  style={[estilos.botonSecundario, estilos.fila, { gap: 10, marginBottom: 10, paddingHorizontal: 16 }]}
                >
                  <Ionicons name={ICONOS.riegos} size={24} color={colores.agua} />
                  <Text style={[estilos.botonSecundarioTexto, { flex: 1, fontSize: tam(17) }]}>{p.nombre}</Text>
                </Pressable>
              ))}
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
              <Pressable
                accessibilityRole="button"
                onPress={() => setRegar(false)}
                style={[estilos.boton, { backgroundColor: colores.gris }]}
              >
                <Text style={estilos.botonTexto}>{t('Cancelar')}</Text>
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
    lleno: { flex: 1 },
    cabecera: {
      backgroundColor: colores.heroFondo,
      borderRadius: 28,
      padding: 20,
      marginBottom: 16,
      overflow: 'hidden',
    },
    circuloGrande: {
      position: 'absolute',
      right: -40,
      top: -50,
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: colores.verdeSuave,
      opacity: 0.18,
    },
    circuloPequeno: {
      position: 'absolute',
      right: 50,
      bottom: -70,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: colores.miel,
      opacity: 0.14,
    },
    fecha: { fontSize: tam(13), fontWeight: '600', color: colores.heroSuave },
    saludoTitulo: { fontSize: tam(30), fontFamily: fuentes.titulo, color: colores.heroTexto, marginTop: 4 },
    saludo: { fontSize: tam(16), color: colores.heroSuave, marginTop: 2 },
    etiquetaAdmin: { backgroundColor: colores.miel, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
    etiquetaAdminTexto: { color: '#1c2b22', fontSize: tam(11), fontWeight: '800' },
    marcoFoto: { borderRadius: 24, borderWidth: 2, borderColor: colores.heroSuave, padding: 1 },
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
    rachaMejor: {
      alignSelf: 'flex-start',
      marginTop: 14,
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 5,
    },
    rachaMejorTexto: { fontSize: tam(12), fontWeight: '700', color: colores.heroTexto },
    avisoTexto: { flex: 1, fontSize: tam(16), color: colores.texto },
    tarjetaTitulo: { flex: 1, fontSize: tam(18), fontWeight: '700', color: colores.texto },
    tarjetaTexto: { flex: 1, fontSize: tam(15), color: colores.texto },
    rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
    fondoModal: { flex: 1, backgroundColor: colores.sombra, justifyContent: 'center', padding: 24 },
    opcion: { paddingVertical: 12, alignItems: 'center' },
    opcionTexto: { color: colores.verde, fontSize: tam(15), fontWeight: '600' },
  });
}
