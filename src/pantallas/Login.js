import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estiloChip, estilos, fuentes, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import CampoTexto from '../componentes/CampoTexto';
import Casilla from '../componentes/Casilla';
import MarcoEntrada from '../componentes/MarcoEntrada';
import ReglasContrasena from '../componentes/ReglasContrasena';
import Legal from './Legal';
import { IDIOMAS, idioma, ponerIdioma, t } from '../idioma';
import { hayGoogle } from '../google';
import { fallosEntrar, fallosRegistro } from '../registro';
import { RESPONSABLE } from '../legal';
import { marcado } from '../web';
import { hayPrueba } from '../invitado';

const ORDEN = ['nombre', 'usuario', 'contrasena', 'repetir'];
const VACIO = { nombre: '', usuario: '', contrasena: '', repetir: '', edad: false, privacidad: false, prueba: true };

function Idiomas({ valor, onCambiar }) {
  return (
    <View role="group" aria-label={t('Idioma de la app')} style={[estilos.fila, { gap: 6 }]}>
      {IDIOMAS.map((i) => {
        const e = estiloChip(i.id === valor);
        return (
          <Pressable
            key={i.id}
            accessibilityRole="button"
            {...marcado(i.id === valor)}
            hitSlop={6}
            style={[e.caja, { paddingHorizontal: 12 }]}
            onPress={() => onCambiar(i.id)}
          >
            <Text style={e.texto}>{i.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Olvido({ enNube }) {
  const [abierto, setAbierto] = useState(false);
  const est = crearEstilos();
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        aria-expanded={abierto}
        style={est.olvido}
        onPress={() => setAbierto(!abierto)}
      >
        <Text style={est.enlaceTexto}>{t('No recuerdo la contraseña')}</Text>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={16} color={colores.verde} />
      </Pressable>
      {abierto ? (
        <View style={est.cajaAyuda}>
          <Text style={est.ayudaTexto}>
            {t(
              enNube
                ? 'Como no te pedimos el correo, no podemos mandarte un enlace para cambiarla. Prueba con las contraseñas guardadas de tu móvil o navegador y, si no aparece, escríbenos.'
                : 'Esta cuenta está guardada solo en este dispositivo, así que nadie más puede recuperarla. Prueba con las contraseñas guardadas de tu móvil o navegador.',
            )}
          </Text>
          {enNube ? (
            <Pressable
              accessibilityRole="link"
              style={est.escribir}
              onPress={() => Linking.openURL('mailto:' + RESPONSABLE.email)}
            >
              <Ionicons name="mail-outline" size={18} color={colores.verde} />
              <Text style={est.enlaceTexto}>{t('Escribir un correo')}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export default function Login({ conGoogle = hayGoogle() }) {
  const est = crearEstilos();
  const { entrar, registrar, entrarConGoogle, nube, probar, quiereRegistro, registroVisto } = useCuenta();
  const [modo, setModo] = useState(quiereRegistro ? 'registro' : 'entrar');
  const [conPrueba, setConPrueba] = useState(false);
  const [valores, setValores] = useState(VACIO);
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [repetido, setRepetido] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [ver, setVer] = useState(false);
  const [idiomaElegido, setIdiomaElegido] = useState(idioma());
  const [verLegal, setVerLegal] = useState(false);
  const refs = useRef({});
  const refScroll = useRef(null);
  const registro = modo === 'registro';
  const fallos = registro ? fallosRegistro(valores) : fallosEntrar(valores);
  if (registro && repetido && repetido === valores.usuario) fallos.usuario = 'Ese usuario ya existe';

  const abrir = useEffectEvent(() => {
    if (quiereRegistro) registroVisto();
    hayPrueba().then(setConPrueba);
  });

  useEffect(() => {
    abrir();
  }, []);

  function cambiar(clave, valor) {
    setValores((v) => ({ ...v, [clave]: valor }));
    setError('');
  }

  function fallo(clave) {
    const seVe = enviado || (registro && tocados[clave] && valores[clave]);
    return seVe && fallos[clave] ? t(fallos[clave]) : '';
  }

  function elegirIdioma(i) {
    ponerIdioma(i);
    setIdiomaElegido(i);
  }

  function enfocarCampo(clave) {
    const campo = refs.current[clave];
    if (campo && campo.focus) campo.focus();
  }

  async function mientras(accion) {
    setOcupado(true);
    const mal = await accion();
    setOcupado(false);
    return mal || '';
  }

  async function enviar() {
    if (ocupado) return;
    setEnviado(true);
    setError('');
    const primero = ORDEN.find((c) => fallos[c]);
    if (primero) {
      enfocarCampo(primero);
      return;
    }
    if (Object.keys(fallos).length) return;
    const { nombre, usuario, contrasena, edad, privacidad } = valores;
    const prueba = conPrueba && valores.prueba;
    const mal = await mientras(() =>
      registro
        ? registrar(nombre, usuario, contrasena, idiomaElegido, { edad, privacidad, prueba })
        : entrar(usuario, contrasena),
    );
    if (mal === 'Ese usuario ya existe') {
      setRepetido(usuario);
      enfocarCampo('usuario');
      return;
    }
    setError(mal);
  }

  async function google() {
    if (ocupado) return;
    setError(await mientras(() => entrarConGoogle(undefined, { prueba: registro && conPrueba && valores.prueba })));
  }

  function cambiarModo() {
    setModo(registro ? 'entrar' : 'registro');
    setValores((v) => ({ ...VACIO, usuario: v.usuario }));
    setTocados({});
    setEnviado(false);
    setVer(false);
    setError('');
    if (refScroll.current && refScroll.current.scrollTo) refScroll.current.scrollTo({ y: 0, animated: false });
  }

  function campo(clave, siguiente) {
    return {
      valor: valores[clave],
      onCambio: (v) => cambiar(clave, v),
      error: fallo(clave),
      refCampo: (r) => (refs.current[clave] = r),
      onSalir: () => setTocados((x) => ({ ...x, [clave]: true })),
      onEnviar: siguiente ? () => enfocarCampo(siguiente) : enviar,
      returnKeyType: siguiente ? 'next' : 'go',
    };
  }

  const coinciden = registro && valores.repetir !== '' && valores.repetir === valores.contrasena;

  return (
    <MarcoEntrada bajo={registro} refScroll={refScroll}>
      <View style={est.arriba}>
        <Idiomas valor={idiomaElegido} onCambiar={elegirIdioma} />
      </View>
      <Text style={est.titulo} accessibilityRole="header" aria-level={1}>
        {t(registro ? 'Crea tu cuenta' : 'Hola de nuevo')}
      </Text>
      <Text style={est.subtitulo}>
        {t(registro ? 'Es gratis y se tarda un minuto' : 'Inicia sesión para ver tu huerto')}
      </Text>

      <View role="form" aria-label={t(registro ? 'Crea tu cuenta' : 'Inicia sesión')}>
        {registro ? (
          <CampoTexto
            {...campo('nombre', 'usuario')}
            etiqueta={t('Nombre')}
            icono="happy-outline"
            ejemplo={t('Ej: Ana')}
            pista={t('Así te saluda la app')}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            maxLength={60}
          />
        ) : null}
        <CampoTexto
          {...campo('usuario', 'contrasena')}
          etiqueta={t('Usuario')}
          icono="person-outline"
          ejemplo={t('Ej: ana')}
          pista={registro ? t('De 3 a 20 letras o números, sin espacios') : undefined}
          autoComplete={registro && Platform.OS !== 'web' ? 'username-new' : 'username'}
          textContentType="username"
        />
        <CampoTexto
          {...campo('contrasena', registro ? 'repetir' : null)}
          etiqueta={t('Contraseña')}
          icono="lock-closed-outline"
          secreto
          visible={ver}
          onVer={setVer}
          autoComplete={registro ? 'new-password' : 'current-password'}
          textContentType={registro ? 'newPassword' : 'password'}
        />
        {registro ? (
          <>
            <ReglasContrasena texto={valores.contrasena} usuario={valores.usuario} />
            <CampoTexto
              {...campo('repetir')}
              etiqueta={t('Repetir contraseña')}
              icono="lock-closed-outline"
              secreto
              visible={ver}
              bien={coinciden}
              pista={t(coinciden ? 'Las contraseñas coinciden' : 'Apúntala en un sitio seguro')}
              autoComplete="new-password"
              textContentType="newPassword"
            />
            <View style={est.casillas}>
              <Casilla
                marcada={valores.edad}
                onCambiar={(v) => cambiar('edad', v)}
                texto={t('Tengo 14 años o más')}
                error={fallo('edad')}
              />
              <Casilla
                marcada={valores.privacidad}
                onCambiar={(v) => cambiar('privacidad', v)}
                texto={t('He leído y acepto la política de privacidad y las condiciones de uso')}
                error={fallo('privacidad')}
              />
              {conPrueba ? (
                <Casilla
                  marcada={valores.prueba}
                  onCambiar={(v) => cambiar('prueba', v)}
                  texto={t('Llevar a mi cuenta lo que he apuntado probando')}
                />
              ) : null}
            </View>
            <Pressable style={est.leer} onPress={() => setVerLegal(true)} accessibilityRole="link">
              <Text style={est.enlaceTexto}>{t('Leer la política y las condiciones')}</Text>
            </Pressable>
          </>
        ) : null}

        {error ? (
          <View accessibilityRole="alert" style={est.error}>
            <Ionicons name="alert-circle" size={20} color={colores.rojo} />
            <Text style={est.errorTexto}>{t(error)}</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: ocupado }}
          style={[estilos.boton, est.boton, { opacity: ocupado ? 0.6 : 1 }]}
          onPress={enviar}
        >
          {ocupado ? (
            <ActivityIndicator color={colores.blanco} />
          ) : (
            <Text style={estilos.botonTexto}>{t(registro ? 'Crear cuenta' : 'Entrar')}</Text>
          )}
        </Pressable>
      </View>
      {registro ? null : <Olvido enNube={Boolean(nube)} />}

      {conGoogle && entrarConGoogle ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: ocupado }}
          style={[estilos.botonSecundario, estilos.fila, est.google, { opacity: ocupado ? 0.6 : 1 }]}
          onPress={google}
        >
          <Ionicons name="logo-google" size={20} color={colores.texto} />
          <Text style={estilos.botonSecundarioTexto}>{t('Continuar con Google')}</Text>
        </Pressable>
      ) : null}

      <View style={[estilos.fila, est.separador]}>
        <View style={est.linea} />
        <Text style={est.oTexto}>{t('o')}</Text>
        <View style={est.linea} />
      </View>
      <Pressable accessibilityRole="button" style={estilos.botonSecundario} onPress={cambiarModo}>
        <Text style={[estilos.botonSecundarioTexto, est.centrado]}>
          {t(registro ? 'Ya tengo cuenta, quiero entrar' : 'No tengo cuenta, quiero registrarme')}
        </Text>
      </Pressable>
      {registro ? null : (
        <>
          <Pressable
            accessibilityRole="button"
            style={[estilos.botonSecundario, est.probar]}
            onPress={() => probar(idiomaElegido)}
          >
            <Text style={[estilos.botonSecundarioTexto, est.centrado]}>
              {t(conPrueba ? 'Seguir probando sin cuenta' : 'Probar sin cuenta')}
            </Text>
          </Pressable>
          <Text style={est.notaProbar}>{t('Lo que apuntes se guarda solo en este dispositivo.')}</Text>
        </>
      )}
      <Pressable style={est.enlaceLegal} onPress={() => setVerLegal(true)} accessibilityRole="link">
        <Text style={est.enlaceLegalTexto}>{t('Privacidad y aviso legal')}</Text>
      </Pressable>
      {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
    </MarcoEntrada>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    arriba: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10 },
    titulo: { fontSize: tam(28), fontFamily: fuentes.titulo, color: colores.texto, letterSpacing: -0.3 },
    subtitulo: { fontSize: tam(15), color: colores.gris, marginTop: 4, marginBottom: 4 },
    casillas: { marginTop: 6 },
    leer: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginLeft: 32 },
    error: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 16,
      padding: 14,
      borderRadius: 14,
      backgroundColor: colores.rojoClaro,
    },
    errorTexto: { flex: 1, color: colores.rojo, fontSize: tam(15), fontWeight: '600', lineHeight: tam(21) },
    boton: { marginTop: 20 },
    google: { gap: 10, marginTop: 12 },
    olvido: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      marginTop: 6,
    },
    cajaAyuda: { padding: 14, borderRadius: 14, backgroundColor: colores.verdeClaro },
    ayudaTexto: { color: colores.texto, fontSize: tam(14), lineHeight: tam(20) },
    escribir: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, alignSelf: 'flex-start' },
    separador: { gap: 10, marginVertical: 14 },
    linea: { flex: 1, height: 1, backgroundColor: colores.borde },
    oTexto: { color: colores.gris, fontSize: tam(13) },
    probar: { marginTop: 10 },
    notaProbar: { color: colores.gris, fontSize: tam(13), textAlign: 'center', marginTop: 6 },
    centrado: { textAlign: 'center' },
    enlaceTexto: { color: colores.verde, fontSize: tam(14), fontWeight: '700' },
    enlaceLegal: { marginTop: 10, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
    enlaceLegalTexto: { color: colores.gris, fontSize: tam(13), textDecorationLine: 'underline' },
  });
}
