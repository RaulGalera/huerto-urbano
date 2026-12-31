import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Pagina from '../componentes/Pagina';
import { colores, estilos, tam, porTema } from '../estilos';
import { useCuenta } from '../cuenta';
import { codigoValido, crearCompartir, useHuerto, verCodigo } from '../compartir';
import { olvidarHuerto, olvidarHuertosSinAcceso } from '../limpiar';
import { confirmar } from '../confirmar';
import { t, tError } from '../idioma';
import { verFecha } from '../util';

function Boton({ texto, onPress, secundario, icono }) {
  const e = crearEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[secundario ? estilos.botonSecundario : estilos.boton, e.boton]}
    >
      <View style={[estilos.fila, { gap: 6, justifyContent: 'center' }]}>
        {icono ? <Ionicons name={icono} size={20} color={secundario ? colores.texto : colores.blanco} /> : null}
        <Text style={secundario ? estilos.botonSecundarioTexto : estilos.botonTexto}>{texto}</Text>
      </View>
    </Pressable>
  );
}

function Persona({ nombre, texto, boton, onBoton, otroBoton, onOtro }) {
  const e = crearEstilos();
  return (
    <View style={[estilos.tarjeta, e.persona]}>
      <View style={e.icono}>
        <Ionicons name="person-outline" size={22} color={colores.verde} />
      </View>
      <View style={{ flex: 1, minWidth: 140 }}>
        <Text style={estilos.tarjetaTitulo}>{nombre}</Text>
        {texto ? <Text style={estilos.tarjetaTexto}>{texto}</Text> : null}
      </View>
      {otroBoton ? (
        <Pressable accessibilityRole="button" onPress={onOtro} style={e.enlace}>
          <Text style={e.enlaceTexto}>{otroBoton}</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" onPress={onBoton} style={e.enlace}>
        <Text style={[e.enlaceTexto, { color: colores.rojo }]}>{boton}</Text>
      </Pressable>
    </View>
  );
}

export default function Compartir({ onCerrar }) {
  const e = crearEstilos();
  const { nube, usuario } = useCuenta();
  const { huerto, elegir } = useHuerto();
  const [estado, setEstado] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');
  const api = nube ? crearCompartir(nube) : null;

  async function intentar(accion) {
    setAviso('');
    try {
      await accion();
      const nuevo = await api.leer();
      setEstado(nuevo);
      const mios = nuevo.huertos.map((h) => h.id);
      if (huerto && !mios.includes(huerto.id)) elegir(null);
      await olvidarHuertosSinAcceso(usuario.id, mios);
      return nuevo;
    } catch (err) {
      setAviso(tError(err.message) || t('No se ha podido conectar con el servidor'));
      return null;
    }
  }

  const cargar = useEffectEvent(async () => {
    if (!api) return;
    const leido = await intentar(async () => {});
    const abierto = huerto && leido && leido.huertos.find((h) => h.id === huerto.id);
    if (abierto && abierto.nombre !== huerto.nombre) elegir(abierto);
  });

  useEffect(() => {
    cargar();
  }, []);

  function unirse() {
    if (!codigoValido(codigo)) {
      setAviso(t('El código tiene 8 letras y números, por ejemplo ABCD-2345'));
      return;
    }
    intentar(async () => {
      const nuevo = await api.unirse(codigo);
      setCodigo('');
      elegir(nuevo);
      onCerrar();
    });
  }

  function sacar(m) {
    const pregunta = t('¿Sacar a') + ' ' + m.nombre + ' ' + t('de tu huerto?');
    confirmar(pregunta, () => intentar(() => api.sacar(m.id)), 'Sacar');
  }

  function salir(h) {
    const dejar = async () => {
      await api.salir(h.id);
      if (huerto && huerto.id === h.id) elegir(null);
      await olvidarHuerto(usuario.id, h.id);
    };
    confirmar(t('¿Salir del huerto de') + ' ' + h.nombre + '?', () => intentar(dejar), 'Salir');
  }

  function abrir(h) {
    elegir(h);
    onCerrar();
  }

  const invitacion = estado && estado.invitacion;

  return (
    <Pagina titulo={t('Huerto compartido')} onCerrar={onCerrar}>
      <Text style={e.explicacion}>
        {t(
          'Para huertos comunitarios o familiares: invita a otras personas con un código y podréis apuntar entre todos los riegos, siembras, cosechas y plagas.',
        )}
      </Text>
      {!api ? (
        <Text style={estilos.vacio}>{t('Para compartir el huerto tienes que entrar con una cuenta en la nube.')}</Text>
      ) : (
        <>
          {aviso ? (
            <Text accessibilityRole="alert" style={e.aviso}>
              {aviso}
            </Text>
          ) : null}

          <Text style={estilos.seccion} accessibilityRole="header">
            {t('Invitar a mi huerto')}
          </Text>
          <Text style={e.explicacion}>
            {t(
              'Quien tenga el código verá tus parcelas y temporadas y podrá apuntar riegos, siembras, cosechas y plagas. No verá tu perfil, tus ajustes ni tus sensores. El código dura 7 días.',
            )}
          </Text>
          {invitacion ? (
            <View style={[estilos.tarjeta, { alignItems: 'center' }]}>
              <Text
                style={e.codigo}
                selectable
                accessibilityLabel={t('Código') + ' ' + invitacion.codigo.split('').join(' ')}
              >
                {verCodigo(invitacion.codigo)}
              </Text>
              <Text style={estilos.tarjetaTexto}>
                {t('Caduca el')} {verFecha(invitacion.caduca.slice(0, 10))}
              </Text>
              <View style={e.botones}>
                <Boton secundario icono="refresh" texto={t('Código nuevo')} onPress={() => intentar(api.invitar)} />
                <Boton
                  secundario
                  icono="close"
                  texto={t('Quitar código')}
                  onPress={() => intentar(api.quitarInvitacion)}
                />
              </View>
            </View>
          ) : (
            <Boton icono="key-outline" texto={t('Crear código')} onPress={() => intentar(api.invitar)} />
          )}

          <Text style={estilos.seccion} accessibilityRole="header">
            {t('Personas en mi huerto')}
          </Text>
          {estado && estado.miembros.length ? (
            estado.miembros.map((m) => (
              <Persona
                key={m.id}
                nombre={m.nombre}
                texto={t('Desde el') + ' ' + verFecha(m.desde.slice(0, 10))}
                boton={t('Sacar')}
                onBoton={() => sacar(m)}
              />
            ))
          ) : (
            <Text style={estilos.tarjetaTexto}>{t('Todavía no hay nadie más.')}</Text>
          )}

          <Text style={estilos.seccion} accessibilityRole="header">
            {t('Huertos en los que estoy')}
          </Text>
          {huerto ? (
            <Boton secundario icono="home-outline" texto={t('Volver a mi huerto')} onPress={() => abrir(null)} />
          ) : null}
          {estado && estado.huertos.length ? (
            estado.huertos.map((h) => (
              <Persona
                key={h.id}
                nombre={t('Huerto de') + ' ' + h.nombre}
                texto={huerto && huerto.id === h.id ? t('Lo estás viendo ahora') : null}
                otroBoton={huerto && huerto.id === h.id ? null : t('Abrir')}
                onOtro={() => abrir(h)}
                boton={t('Salir')}
                onBoton={() => salir(h)}
              />
            ))
          ) : (
            <Text style={estilos.tarjetaTexto}>{t('No estás en el huerto de nadie.')}</Text>
          )}

          <Text style={estilos.seccion} accessibilityRole="header">
            {t('Unirme a un huerto')}
          </Text>
          <Text style={estilos.etiqueta} nativeID="etiquetaCodigo">
            {t('Código que te han pasado')}
          </Text>
          <TextInput
            style={[estilos.input, e.campoCodigo]}
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={12}
            placeholder="ABCD-2345"
            accessibilityLabel={t('Código que te han pasado')}
            aria-labelledby="etiquetaCodigo"
            onSubmitEditing={unirse}
          />
          <Boton icono="enter-outline" texto={t('Unirme')} onPress={unirse} />
        </>
      )}
    </Pagina>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    explicacion: { fontSize: tam(15), color: colores.gris, marginBottom: 12 },
    aviso: { color: colores.rojo, fontSize: tam(15), fontWeight: '600', marginBottom: 8 },
    codigo: { fontSize: tam(32), fontWeight: '700', letterSpacing: 4, color: colores.texto },
    botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, justifyContent: 'center' },
    boton: { marginTop: 4, minHeight: 48 },
    persona: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
    icono: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colores.verdeClaro,
      alignItems: 'center',
      justifyContent: 'center',
    },
    enlace: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
    enlaceTexto: { color: colores.verde, fontWeight: '700', fontSize: tam(15) },
    campoCodigo: { fontSize: tam(20), letterSpacing: 2 },
  }),
);
