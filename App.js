import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { DatosProvider, useDatos } from './src/datos';
import { CuentaProvider, useCuenta } from './src/cuenta';
import Login from './src/pantallas/Login';
import Perfil from './src/pantallas/Perfil';
import Bienvenida from './src/componentes/Bienvenida';
import { colores, ponerTema, tam } from './src/estilos';
import Resumen from './src/pantallas/Resumen';
import Parcelas from './src/pantallas/Parcelas';
import Siembras from './src/pantallas/Siembras';
import Riegos from './src/pantallas/Riegos';
import Cosechas from './src/pantallas/Cosechas';
import Temporadas from './src/pantallas/Temporadas';
import { ponerIdioma, t } from './src/idioma';
import { programarAvisos } from './src/avisos';
import { useEscritorio } from './src/ancho';

const pestanas = [
  { clave: 'resumen', texto: 'Inicio', icono: 'home', Pantalla: Resumen },
  { clave: 'parcelas', texto: 'Parcelas', icono: 'grid', Pantalla: Parcelas },
  { clave: 'siembras', texto: 'Siembras', icono: 'leaf', Pantalla: Siembras },
  { clave: 'riegos', texto: 'Riegos', icono: 'water', Pantalla: Riegos },
  { clave: 'cosechas', texto: 'Cosechas', icono: 'basket', Pantalla: Cosechas },
  { clave: 'temporadas', texto: 'Temp.', largo: 'Temporadas', icono: 'calendar', Pantalla: Temporadas },
];

function Contenido({ perfil, setPerfil }) {
  const { cargado, datos } = useDatos();
  const { usuario, marcarBienvenida } = useCuenta();
  const avisos = usuario ? usuario.avisos : undefined;

  useEffect(() => {
    if (!cargado || avisos === undefined) return;
    programarAvisos(datos, avisos).catch(() => {});
  }, [cargado, datos, avisos]);
  const [actual, setActual] = useState('resumen');
  const { escritorio } = useEscritorio();
  const { Pantalla } = pestanas.find((p) => p.clave === actual);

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
        <View
          style={{
            width: 230,
            borderRightWidth: 1,
            borderColor: colores.borde,
            backgroundColor: colores.superficie,
            paddingTop: 24,
            paddingHorizontal: 12,
          }}
        >
          <View
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, marginBottom: 24 }}
          >
            <Ionicons name="leaf" size={26} color={colores.verde} />
            <Text style={{ fontSize: tam(18), fontWeight: '700', color: colores.texto }}>Huerto Urbano</Text>
          </View>
          {pestanas.map((p) => {
            const activo = !perfil && p.clave === actual;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityLabel={t(p.largo || p.texto)}
                aria-selected={activo}
                key={p.clave}
                onPress={() => {
                  setPerfil(false);
                  setActual(p.clave);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 11,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  marginBottom: 4,
                  backgroundColor: activo ? colores.verdeClaro : 'transparent',
                }}
              >
                <Ionicons
                  name={activo ? p.icono : p.icono + '-outline'}
                  size={20}
                  color={activo ? colores.verde : colores.gris}
                />
                <Text
                  style={{
                    fontSize: tam(15),
                    fontWeight: activo ? '700' : '400',
                    color: activo ? colores.verde : colores.texto,
                  }}
                >
                  {t(p.largo || p.texto)}
                </Text>
              </Pressable>
            );
          })}
          <View style={{ flex: 1 }} />
          <Pressable
            accessibilityRole="button"
            aria-selected={perfil}
            onPress={() => setPerfil(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 11,
              paddingHorizontal: 12,
              borderRadius: 8,
              marginBottom: 16,
              backgroundColor: perfil ? colores.verdeClaro : 'transparent',
            }}
          >
            <Ionicons
              name={perfil ? 'person-circle' : 'person-circle-outline'}
              size={22}
              color={perfil ? colores.verde : colores.gris}
            />
            <Text
              style={{
                fontSize: tam(15),
                fontWeight: perfil ? '700' : '400',
                color: perfil ? colores.verde : colores.texto,
              }}
            >
              {t('Mi cuenta')}
            </Text>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1, width: '100%', maxWidth: 1600, alignSelf: 'center', paddingHorizontal: 16 }}>
            {perfil ? (
              <Perfil incrustado onCerrar={() => setPerfil(false)} />
            ) : (
              <Pantalla onPerfil={() => setPerfil(true)} onIr={setActual} />
            )}
          </View>
        </View>
        {extras}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <Pantalla onPerfil={() => setPerfil(true)} onIr={setActual} />
      </View>
      <View
        style={{
          flexDirection: 'row',
          borderTopWidth: 1,
          borderColor: colores.borde,
          backgroundColor: colores.superficie,
          paddingTop: 10,
          paddingBottom: 12,
        }}
      >
        {pestanas.map((p) => {
          const activo = p.clave === actual;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={t(p.largo || p.texto)}
              aria-selected={activo}
              key={p.clave}
              onPress={() => setActual(p.clave)}
              style={{ flex: 1, alignItems: 'center' }}
            >
              <Ionicons
                name={activo ? p.icono : p.icono + '-outline'}
                size={22}
                color={activo ? colores.verde : colores.gris}
              />
              <Text
                maxFontSizeMultiplier={1.3}
                numberOfLines={1}
                style={{
                  fontSize: tam(11),
                  marginTop: 3,
                  fontWeight: activo ? '700' : '400',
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
  if (!usuario) return <Login />;
  return (
    <DatosProvider key={usuario.id} usuarioId={usuario.id} migrar={usuarios[0] && usuarios[0].id === usuario.id}>
      <Contenido key={usuario.idioma || 'es'} perfil={perfil} setPerfil={setPerfil} />
    </DatosProvider>
  );
}

export function elegirTema(preferencia, sistema) {
  if (preferencia === 'claro' || preferencia === 'oscuro') return preferencia;
  return sistema === 'dark' ? 'oscuro' : 'claro';
}

function Marco() {
  const { usuario } = useCuenta();
  const sistema = useColorScheme();
  const [perfil, setPerfil] = useState(false);
  const { escritorio } = useEscritorio();
  const id = usuario ? usuario.id : null;
  useEffect(() => {
    setPerfil(false);
  }, [id]);
  const actual = elegirTema(usuario && usuario.tema, sistema);
  const texto = (usuario && usuario.texto) || 'normal';
  ponerTema(actual, texto);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = actual === 'oscuro' ? 'dark' : 'light';
      document.body.style.backgroundColor = colores.fondo;
    }
  }, [actual]);
  return (
    <SafeAreaView key={actual + texto} style={{ flex: 1, backgroundColor: colores.fondo }}>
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
