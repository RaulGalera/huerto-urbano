import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Ionicons } from './src/componentes/Icono';
import { DatosProvider, useDatos } from './src/datos';
import { HuertoActivo } from './src/compartir';
import AvisoHuerto from './src/componentes/AvisoHuerto';
import AvisoPrueba from './src/componentes/AvisoPrueba';
import { CuentaProvider, useCuenta } from './src/cuenta';
import Login from './src/pantallas/Login';
import Condiciones from './src/pantallas/Condiciones';
import { faltaAceptar } from './src/legal';
import Perfil from './src/pantallas/Perfil';
import Bienvenida from './src/componentes/Bienvenida';
import { colores, esSencillo, fuentes, ponerTema, tam } from './src/estilos';
import Resumen from './src/pantallas/Resumen';
import Parcelas from './src/pantallas/Parcelas';
import Siembras from './src/pantallas/Siembras';
import Riegos from './src/pantallas/Riegos';
import Cosechas from './src/pantallas/Cosechas';
import Temporadas from './src/pantallas/Temporadas';
import Plagas from './src/pantallas/Plagas';
import Semillas from './src/pantallas/Semillas';
import Inicio from './src/pantallas/Inicio';
import Mas from './src/pantallas/Mas';
import FichaParcela from './src/pantallas/FichaParcela';
import FotoPerfil from './src/componentes/FotoPerfil';
import AvisoConexion from './src/componentes/AvisoConexion';
import AvisoRechazos from './src/componentes/AvisoRechazos';
import Transicion from './src/componentes/Transicion';
import { NotificacionProvider } from './src/componentes/Notificacion';
import { FestejoProvider } from './src/componentes/Festejo';
import { esModoSencillo, PESTANAS_COMPLETO, PESTANAS_SENCILLO, pestanaMarcada, textoDe } from './src/modo';
import { ponerIdioma, t } from './src/idioma';
import { programarAvisos } from './src/avisos';
import { useClima } from './src/useClima';
import { letraPestana, useEscritorio } from './src/ancho';
import { conEspacio, enfocar, estiloFoco, recuperarFoco } from './src/web';
import { olvidarEscaneo, parcelaEscaneada } from './src/enlaces';

const PANTALLAS = { inicio: Inicio, resumen: Resumen, parcelas: Parcelas, siembras: Siembras, riegos: Riegos };
Object.assign(PANTALLAS, { cosechas: Cosechas, temporadas: Temporadas, plagas: Plagas, semillas: Semillas, mas: Mas });

function Saltar() {
  const [foco, setFoco] = useState(false);
  const e = crearEstilos();
  if (Platform.OS !== 'web') return null;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => enfocar('contenido')}
      onFocus={() => setFoco(true)}
      onBlur={() => setFoco(false)}
      style={foco ? e.saltarVisible : e.oculto}
    >
      <Text style={e.saltarTexto}>{t('Saltar al contenido')}</Text>
    </Pressable>
  );
}

function Contenido({ perfil, setPerfil }) {
  const { cargado, datos, guardarAjustes } = useDatos();
  useClima(datos, guardarAjustes, cargado);
  const { usuario, marcarBienvenida } = useCuenta();
  const avisos = usuario ? usuario.avisos : undefined;

  useEffect(() => {
    if (!cargado || avisos === undefined) return;
    programarAvisos(datos, avisos).catch(() => {});
  }, [cargado, datos, avisos]);
  const sencillo = esModoSencillo(usuario);
  const pestanas = sencillo ? PESTANAS_SENCILLO : PESTANAS_COMPLETO;
  const [actual, setActual] = useState(pestanas[0].clave);
  const [abrir, setAbrir] = useState({ clave: null, vez: 0, inicial: null });
  const [escaneada, setEscaneada] = useState(parcelaEscaneada);
  const { escritorio, ancho } = useEscritorio();
  const Pantalla = PANTALLAS[actual];
  const e = crearEstilos();
  const letra = letraPestana(
    ancho,
    pestanas.map((p) => t(p.texto)),
    sencillo ? 13 : tam(11),
  );
  const marcada = pestanaMarcada(pestanas, actual);

  useEffect(() => {
    recuperarFoco('contenido');
  }, [actual, perfil]);

  function ir(clave, nuevo, inicial = null) {
    setActual(clave);
    setAbrir((a) => ({ clave: nuevo ? clave : null, vez: a.vez + 1, inicial }));
  }

  function cerrarEscaneada(vista) {
    if (vista) olvidarEscaneo();
    setEscaneada(null);
  }

  const pantalla = (
    <View style={e.lleno}>
      {marcada !== actual ? (
        <Pressable accessibilityRole="button" onPress={() => ir('mas')} style={e.volver}>
          <Ionicons name="chevron-back" size={22} color={colores.verde} />
          <Text style={e.volverTexto}>{t('Volver a Más')}</Text>
        </Pressable>
      ) : null}
      <AvisoHuerto />
      {actual === pestanas[0].clave ? <AvisoPrueba /> : null}
      <AvisoConexion />
      <AvisoRechazos />
      <NotificacionProvider>
        <FestejoProvider>
          <Transicion key={actual + abrir.vez}>
            <Pantalla
              abrirNuevo={abrir.clave === actual}
              inicial={abrir.inicial}
              onPerfil={() => setPerfil(true)}
              onIr={ir}
            />
          </Transicion>
          {escaneada && (!usuario || usuario.bienvenida) ? (
            <FichaParcela id={escaneada} onCerrar={cerrarEscaneada} onIr={ir} />
          ) : null}
        </FestejoProvider>
      </NotificacionProvider>
    </View>
  );

  if (!cargado) return <Cargando />;

  const extras = (
    <>
      {perfil && !escritorio ? <Perfil onCerrar={() => setPerfil(false)} /> : null}
      {usuario && !usuario.bienvenida ? <Bienvenida onFin={() => marcarBienvenida(usuario.id)} /> : null}
    </>
  );

  if (escritorio) {
    return (
      <View style={e.filaLlena}>
        <Saltar />
        <View role="navigation" aria-label={t('Menú principal')} style={e.menu}>
          <View style={e.marca}>
            <View style={e.marcaIcono}>
              <Ionicons name="leaf" size={22} color={colores.verdeOscuro} />
            </View>
            <Text style={e.marcaTexto}>Huerto Urbano</Text>
          </View>
          <View role="tablist" aria-orientation="vertical">
            {pestanas.map((p) => {
              const activo = !perfil && p.clave === marcada;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityLabel={t(p.largo || p.texto)}
                  aria-selected={activo}
                  key={p.clave}
                  onPress={() => {
                    setPerfil(false);
                    ir(p.clave);
                  }}
                  style={({ hovered }) => [e.opcionMenu, fondoMenu(activo, hovered)]}
                >
                  <Ionicons
                    name={activo ? p.icono : p.icono + '-outline'}
                    size={20}
                    color={activo ? colores.heroFondo : colores.heroSuave}
                  />
                  <Text style={[e.opcionMenuTexto, activo && e.opcionMenuTextoActivo]}>{t(p.largo || p.texto)}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={e.lleno} />
          <Pressable
            accessibilityRole="button"
            aria-current={perfil ? 'page' : undefined}
            onPress={() => setPerfil(true)}
            style={({ hovered }) => [e.opcionMenu, e.miCuenta, fondoMenu(perfil, hovered)]}
          >
            {usuario && usuario.foto ? (
              <FotoPerfil tamano={26} />
            ) : (
              <Ionicons
                name={perfil ? 'person-circle' : 'person-circle-outline'}
                size={24}
                color={perfil ? colores.heroFondo : colores.heroSuave}
              />
            )}
            <Text style={[e.opcionMenuTexto, perfil && e.opcionMenuTextoActivo]}>{t('Mi cuenta')}</Text>
          </Pressable>
        </View>
        <View style={e.lleno}>
          <View role="main" nativeID="contenido" tabIndex={-1} style={e.contenidoAncho}>
            {perfil ? <Perfil incrustado onCerrar={() => setPerfil(false)} /> : pantalla}
          </View>
        </View>
        {extras}
      </View>
    );
  }

  return (
    <View style={e.lleno}>
      <Saltar />
      <View role="main" nativeID="contenido" tabIndex={-1} style={e.lleno}>
        {pantalla}
      </View>
      <View role="tablist" aria-label={t('Menú principal')} style={e.barra}>
        {pestanas.map((p) => {
          const activo = p.clave === marcada;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={t(p.largo || p.texto)}
              aria-selected={activo}
              key={p.clave}
              onPress={() => ir(p.clave)}
              {...conEspacio(() => ir(p.clave))}
              style={e.pestana}
            >
              <View style={[e.pestanaIcono, activo && e.pestanaIconoActivo]}>
                <Ionicons
                  name={activo ? p.icono : p.icono + '-outline'}
                  size={sencillo ? 26 : 22}
                  color={activo ? colores.verde : colores.gris}
                />
              </View>
              <Text
                maxFontSizeMultiplier={1.3}
                numberOfLines={1}
                style={[e.pestanaTexto, { fontSize: letra }, activo && e.pestanaTextoActiva]}
              >
                {t(p.texto)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {extras}
    </View>
  );
}

function Sesion({ perfil, setPerfil }) {
  const { cargado, usuario, usuarios } = useCuenta();
  const e = crearEstilos();
  if (usuario) ponerIdioma(usuario.idioma || 'es');
  if (!cargado) return <Cargando />;
  if (!usuario) {
    return (
      <View role="main" style={e.lleno}>
        <Login />
      </View>
    );
  }
  if (faltaAceptar(usuario)) {
    return (
      <View role="main" style={e.lleno}>
        <Condiciones />
      </View>
    );
  }
  return (
    <HuertoActivo>
      {(huerto, elegir) => (
        <DatosProvider
          key={usuario.id + (huerto ? '#' + huerto.id : '')}
          usuarioId={usuario.id}
          huerto={huerto}
          onSinAcceso={() => elegir(null)}
          migrar={!huerto && usuarios[0] && usuarios[0].id === usuario.id}
        >
          <Contenido
            key={(usuario.idioma || 'es') + (esModoSencillo(usuario) ? 's' : 'c')}
            perfil={perfil}
            setPerfil={setPerfil}
          />
        </DatosProvider>
      )}
    </HuertoActivo>
  );
}

function Cargando() {
  const e = crearEstilos();
  return (
    <View style={e.cargando}>
      <ActivityIndicator color={colores.verde} size="large" />
    </View>
  );
}

function fondoMenu(activo, encima) {
  if (activo) return { backgroundColor: colores.heroTexto };
  return { backgroundColor: encima ? 'rgba(255,255,255,0.08)' : 'transparent' };
}

function crearEstilos() {
  const sencillo = esSencillo();
  return StyleSheet.create({
    lleno: { flex: 1 },
    filaLlena: { flex: 1, flexDirection: 'row' },
    cargando: { flex: 1, justifyContent: 'center' },
    marco: { flex: 1, backgroundColor: colores.fondo },
    centro: { flex: 1, width: '100%', alignSelf: 'center' },
    centroEstrecho: { maxWidth: 900 },
    oculto: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
    saltarVisible: {
      position: 'absolute',
      top: 8,
      left: 8,
      zIndex: 10,
      backgroundColor: colores.verde,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 8,
    },
    saltarTexto: { color: colores.blanco, fontWeight: '700', fontSize: tam(15) },
    volver: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 48,
      marginTop: 6,
      marginBottom: -14,
      paddingHorizontal: 12,
    },
    volverTexto: { color: colores.verde, fontSize: tam(16), fontWeight: '700' },
    menu: { width: 248, backgroundColor: colores.heroFondo, paddingTop: 28, paddingHorizontal: 14 },
    marca: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, marginBottom: 32 },
    marcaIcono: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: colores.verdeSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    marcaTexto: { flexShrink: 1, fontSize: 20, fontFamily: fuentes.titulo, color: colores.heroTexto },
    opcionMenu: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 14,
      marginBottom: 4,
    },
    miCuenta: { marginBottom: 18 },
    opcionMenuTexto: { fontSize: tam(15), fontWeight: '500', color: colores.heroTexto },
    opcionMenuTextoActivo: { fontWeight: '700', color: colores.heroFondo },
    contenidoAncho: { flex: 1, width: '100%', maxWidth: 1600, alignSelf: 'center', paddingHorizontal: 16 },
    barra: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
      paddingTop: 8,
      paddingBottom: sencillo ? 12 : 10,
      paddingHorizontal: 4,
    },
    pestana: { flex: 1, alignItems: 'center' },
    pestanaIcono: {
      width: sencillo ? 64 : 56,
      height: sencillo ? 36 : 32,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pestanaIconoActivo: { backgroundColor: colores.verdeClaro },
    pestanaTexto: { marginTop: 4, fontWeight: '500', color: colores.gris },
    pestanaTextoActiva: { fontWeight: '700', color: colores.verde },
  });
}

export function elegirTema(preferencia, sistema) {
  if (preferencia === 'claro' || preferencia === 'oscuro') return preferencia;
  return sistema === 'dark' ? 'oscuro' : 'claro';
}

function Marco() {
  useFonts({ Fraunces_600SemiBold, Fraunces_700Bold });
  const { usuario } = useCuenta();
  const sistema = useColorScheme();
  const [perfil, setPerfil] = useState(false);
  const { escritorio } = useEscritorio();
  const id = usuario ? usuario.id : null;
  useEffect(() => {
    setPerfil(false);
  }, [id]);
  const actual = elegirTema(usuario && usuario.tema, sistema);
  const texto = textoDe(usuario);
  const sencillo = esModoSencillo(usuario);
  ponerTema(actual, texto, sencillo);
  estiloFoco(colores.verde);
  const e = crearEstilos();
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = actual === 'oscuro' ? 'dark' : 'light';
      document.body.style.backgroundColor = colores.fondo;
    }
  }, [actual]);
  return (
    <SafeAreaView key={actual + texto + sencillo} style={e.marco}>
      <View style={[e.centro, !escritorio && e.centroEstrecho]}>
        <Sesion perfil={perfil} setPerfil={setPerfil} />
      </View>
      <StatusBar style={actual === 'oscuro' ? 'light' : 'dark'} />
      <NavigationBar style={actual === 'oscuro' ? 'light' : 'dark'} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <CuentaProvider>
        <Marco />
      </CuentaProvider>
    </SafeAreaProvider>
  );
}
