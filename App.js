import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { Ionicons } from './src/componentes/Icono';
import { DatosProvider, useDatos } from './src/datos';
import { CuentaProvider, useCuenta } from './src/cuenta';
import Login from './src/pantallas/Login';
import Condiciones from './src/pantallas/Condiciones';
import { faltaAceptar } from './src/legal';
import Perfil from './src/pantallas/Perfil';
import Bienvenida from './src/componentes/Bienvenida';
import { colores, fuentes, ponerTema, tam } from './src/estilos';
import Resumen from './src/pantallas/Resumen';
import Parcelas from './src/pantallas/Parcelas';
import Siembras from './src/pantallas/Siembras';
import Riegos from './src/pantallas/Riegos';
import Cosechas from './src/pantallas/Cosechas';
import Temporadas from './src/pantallas/Temporadas';
import Plagas from './src/pantallas/Plagas';
import Inicio from './src/pantallas/Inicio';
import Mas from './src/pantallas/Mas';
import FotoPerfil from './src/componentes/FotoPerfil';
import AvisoRechazos from './src/componentes/AvisoRechazos';
import { esModoSencillo, PESTANAS_COMPLETO, PESTANAS_SENCILLO, pestanaMarcada, textoDe } from './src/modo';
import { ponerIdioma, t } from './src/idioma';
import { programarAvisos } from './src/avisos';
import { useEscritorio } from './src/ancho';
import { conEspacio, enfocar, estiloFoco } from './src/web';

const PANTALLAS = { inicio: Inicio, resumen: Resumen, parcelas: Parcelas, siembras: Siembras, riegos: Riegos };
Object.assign(PANTALLAS, { cosechas: Cosechas, temporadas: Temporadas, plagas: Plagas, mas: Mas });

function Saltar() {
  const [foco, setFoco] = useState(false);
  if (Platform.OS !== 'web') return null;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => enfocar('contenido')}
      onFocus={() => setFoco(true)}
      onBlur={() => setFoco(false)}
      style={
        foco
          ? {
              position: 'absolute',
              top: 8,
              left: 8,
              zIndex: 10,
              backgroundColor: colores.verde,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 8,
            }
          : { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 }
      }
    >
      <Text style={{ color: colores.blanco, fontWeight: '700', fontSize: tam(15) }}>{t('Saltar al contenido')}</Text>
    </Pressable>
  );
}

function Contenido({ perfil, setPerfil }) {
  const { cargado, datos } = useDatos();
  const { usuario, marcarBienvenida } = useCuenta();
  const avisos = usuario ? usuario.avisos : undefined;

  useEffect(() => {
    if (!cargado || avisos === undefined) return;
    programarAvisos(datos, avisos).catch(() => {});
  }, [cargado, datos, avisos]);
  const sencillo = esModoSencillo(usuario);
  const pestanas = sencillo ? PESTANAS_SENCILLO : PESTANAS_COMPLETO;
  const [actual, setActual] = useState(pestanas[0].clave);
  const [abrir, setAbrir] = useState({ clave: null, vez: 0 });
  const { escritorio } = useEscritorio();
  const Pantalla = PANTALLAS[actual];
  const marcada = pestanaMarcada(pestanas, actual);

  function ir(clave, nuevo) {
    setActual(clave);
    setAbrir((a) => ({ clave: nuevo ? clave : null, vez: a.vez + 1 }));
  }

  const pantalla = (
    <View style={{ flex: 1 }}>
      {marcada !== actual ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => ir('mas')}
          hitSlop={10}
          style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 16, paddingHorizontal: 16 }]}
        >
          <Ionicons name="chevron-back" size={22} color={colores.verde} />
          <Text style={{ color: colores.verde, fontSize: tam(16), fontWeight: '700' }}>{t('Volver a Más')}</Text>
        </Pressable>
      ) : null}
      <AvisoRechazos />
      <Pantalla
        key={actual + abrir.vez}
        abrirNuevo={abrir.clave === actual}
        onPerfil={() => setPerfil(true)}
        onIr={ir}
      />
    </View>
  );

  if (!cargado) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colores.verde} size="large" />
      </View>
    );
  }

  const extras = (
    <>
      {perfil && !escritorio ? <Perfil onCerrar={() => setPerfil(false)} /> : null}
      {usuario && !usuario.bienvenida ? <Bienvenida onFin={() => marcarBienvenida(usuario.id)} /> : null}
    </>
  );

  if (escritorio) {
    return (
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Saltar />
        <View
          role="navigation"
          aria-label={t('Menú principal')}
          style={{
            width: 248,
            backgroundColor: colores.heroFondo,
            paddingTop: 28,
            paddingHorizontal: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, marginBottom: 32 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: colores.verdeSuave,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="leaf" size={22} color={colores.verdeOscuro} />
            </View>
            <Text style={{ fontSize: tam(20), fontFamily: fuentes.titulo, color: colores.heroTexto }}>
              Huerto Urbano
            </Text>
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
                  style={({ hovered }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: 14,
                    marginBottom: 4,
                    backgroundColor: activo ? colores.heroTexto : hovered ? 'rgba(255,255,255,0.08)' : 'transparent',
                  })}
                >
                  <Ionicons
                    name={activo ? p.icono : p.icono + '-outline'}
                    size={20}
                    color={activo ? colores.heroFondo : colores.heroSuave}
                  />
                  <Text
                    style={{
                      fontSize: tam(15),
                      fontWeight: activo ? '700' : '500',
                      color: activo ? colores.heroFondo : colores.heroTexto,
                    }}
                  >
                    {t(p.largo || p.texto)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flex: 1 }} />
          <Pressable
            accessibilityRole="button"
            aria-current={perfil ? 'page' : undefined}
            onPress={() => setPerfil(true)}
            style={({ hovered }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: 14,
              marginBottom: 18,
              backgroundColor: perfil ? colores.heroTexto : hovered ? 'rgba(255,255,255,0.08)' : 'transparent',
            })}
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
            <Text
              style={{
                fontSize: tam(15),
                fontWeight: perfil ? '700' : '500',
                color: perfil ? colores.heroFondo : colores.heroTexto,
              }}
            >
              {t('Mi cuenta')}
            </Text>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <View
            role="main"
            nativeID="contenido"
            tabIndex={-1}
            style={{ flex: 1, width: '100%', maxWidth: 1600, alignSelf: 'center', paddingHorizontal: 16 }}
          >
            {perfil ? <Perfil incrustado onCerrar={() => setPerfil(false)} /> : pantalla}
          </View>
        </View>
        {extras}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Saltar />
      <View role="main" nativeID="contenido" tabIndex={-1} style={{ flex: 1 }}>
        {pantalla}
      </View>
      <View
        role="tablist"
        aria-label={t('Menú principal')}
        style={{
          flexDirection: 'row',
          borderTopWidth: 1,
          borderColor: colores.borde,
          backgroundColor: colores.superficie,
          paddingTop: 8,
          paddingBottom: sencillo ? 12 : 10,
          paddingHorizontal: 4,
        }}
      >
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
              style={{ flex: 1, alignItems: 'center' }}
            >
              <View
                style={{
                  width: sencillo ? 64 : 56,
                  height: sencillo ? 36 : 32,
                  borderRadius: 999,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: activo ? colores.verdeClaro : 'transparent',
                }}
              >
                <Ionicons
                  name={activo ? p.icono : p.icono + '-outline'}
                  size={sencillo ? 26 : 22}
                  color={activo ? colores.verde : colores.gris}
                />
              </View>
              <Text
                maxFontSizeMultiplier={1.3}
                numberOfLines={1}
                style={{
                  fontSize: sencillo ? 13 : tam(11),
                  marginTop: 4,
                  fontWeight: activo ? '700' : '500',
                  color: activo ? colores.verde : colores.gris,
                }}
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
  if (usuario) ponerIdioma(usuario.idioma || 'es');
  if (!cargado) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colores.verde} size="large" />
      </View>
    );
  }
  if (!usuario) {
    return (
      <View role="main" style={{ flex: 1 }}>
        <Login />
      </View>
    );
  }
  if (faltaAceptar(usuario)) {
    return (
      <View role="main" style={{ flex: 1 }}>
        <Condiciones />
      </View>
    );
  }
  return (
    <DatosProvider key={usuario.id} usuarioId={usuario.id} migrar={usuarios[0] && usuarios[0].id === usuario.id}>
      <Contenido
        key={(usuario.idioma || 'es') + (esModoSencillo(usuario) ? 's' : 'c')}
        perfil={perfil}
        setPerfil={setPerfil}
      />
    </DatosProvider>
  );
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
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = actual === 'oscuro' ? 'dark' : 'light';
      document.body.style.backgroundColor = colores.fondo;
    }
  }, [actual]);
  return (
    <SafeAreaView key={actual + texto + sencillo} style={{ flex: 1, backgroundColor: colores.fondo }}>
      <View style={{ flex: 1, width: '100%', maxWidth: escritorio && usuario ? undefined : 900, alignSelf: 'center' }}>
        <Sesion perfil={perfil} setPerfil={setPerfil} />
      </View>
      <StatusBar style={actual === 'oscuro' ? 'light' : 'dark'} />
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
