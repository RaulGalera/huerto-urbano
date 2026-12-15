import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import Chips from '../componentes/Chips';
import Casilla from '../componentes/Casilla';
import Legal from './Legal';
import { IDIOMAS, idioma, ponerIdioma, t } from '../idioma';
import { hayGoogle } from '../google';

function Campo({ etiqueta, valor, onCambio, secreto, ejemplo, onEnviar }) {
  return (
    <View>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        style={estilos.input}
        accessibilityLabel={etiqueta}
        value={valor}
        onChangeText={onCambio}
        secureTextEntry={secreto}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={ejemplo}
        placeholderTextColor={colores.gris}
        onSubmitEditing={onEnviar}
        returnKeyType={onEnviar ? 'go' : 'next'}
      />
    </View>
  );
}

export default function Login({ conGoogle = hayGoogle() }) {
  const { entrar, registrar, entrarConGoogle } = useCuenta();
  const [modo, setModo] = useState('entrar');
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [repetir, setRepetir] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [idiomaElegido, setIdiomaElegido] = useState(idioma());
  const [edad, setEdad] = useState(false);
  const [privacidad, setPrivacidad] = useState(false);
  const [verLegal, setVerLegal] = useState(false);

  function elegirIdioma(i) {
    ponerIdioma(i);
    setIdiomaElegido(i);
  }

  async function enviar() {
    if (ocupado) return;
    if (modo === 'entrar') {
      setOcupado(true);
      const fallo = await entrar(usuario, contrasena);
      setOcupado(false);
      setError(fallo || '');
      return;
    }
    if (contrasena !== repetir) {
      setError(t('Las contraseñas no coinciden'));
      return;
    }
    setOcupado(true);
    const fallo = await registrar(nombre, usuario, contrasena, idiomaElegido, { edad, privacidad });
    setOcupado(false);
    setError(fallo || '');
  }

  async function google() {
    if (ocupado) return;
    setOcupado(true);
    const fallo = await entrarConGoogle();
    setOcupado(false);
    setError(fallo || '');
  }

  function cambiarModo() {
    setModo(modo === 'entrar' ? 'registro' : 'entrar');
    setError('');
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 24,
          width: '100%',
          maxWidth: 480,
          alignSelf: 'center',
        }}
      >
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 30,
              backgroundColor: colores.heroFondo,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ rotate: '-6deg' }],
            }}
          >
            <Ionicons name="leaf" size={46} color={colores.verdeSuave} />
          </View>
          <Text
            style={[estilos.titulo, { fontSize: tam(34), marginTop: 18, marginBottom: 4 }]}
            accessibilityRole="header"
            aria-level={1}
          >
            Huerto Urbano
          </Text>
          <Text style={[estilos.tarjetaTexto, { fontSize: tam(15) }]}>
            {t(modo === 'entrar' ? 'Inicia sesión para ver tu huerto' : 'Crea tu cuenta')}
          </Text>
        </View>

        {modo === 'registro' ? (
          <Campo etiqueta={t('Nombre')} valor={nombre} onCambio={setNombre} ejemplo={t('Ej: Ana')} />
        ) : null}
        <Campo etiqueta={t('Usuario')} valor={usuario} onCambio={setUsuario} ejemplo={t('Ej: ana')} />
        <Campo
          etiqueta={t('Contraseña')}
          valor={contrasena}
          onCambio={setContrasena}
          secreto
          onEnviar={modo === 'entrar' ? enviar : undefined}
        />
        {modo === 'registro' ? (
          <Campo etiqueta={t('Repetir contraseña')} valor={repetir} onCambio={setRepetir} secreto onEnviar={enviar} />
        ) : null}
        {modo === 'registro' ? (
          <View>
            <Text style={estilos.etiqueta}>{t('Idioma de la app')}</Text>
            <Chips opciones={IDIOMAS} valor={idiomaElegido} onCambiar={elegirIdioma} abajo={0} />
            <Casilla marcada={edad} onCambiar={setEdad} texto={t('Tengo 14 años o más')} />
            <Casilla
              marcada={privacidad}
              onCambiar={setPrivacidad}
              texto={t('He leído y acepto la política de privacidad y las condiciones de uso')}
            />
          </View>
        ) : null}

        {error ? (
          <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 14 }}>
            {t(error)}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: ocupado }}
          style={[estilos.boton, { marginTop: 24, opacity: ocupado ? 0.6 : 1 }]}
          onPress={enviar}
        >
          {ocupado ? (
            <ActivityIndicator color={colores.blanco} />
          ) : (
            <Text style={estilos.botonTexto}>{t(modo === 'entrar' ? 'Entrar' : 'Crear cuenta')}</Text>
          )}
        </Pressable>
        {conGoogle && entrarConGoogle ? (
          <View>
            <View style={[estilos.fila, { gap: 10, marginTop: 18 }]}>
              <View style={{ flex: 1, height: 1, backgroundColor: colores.borde }} />
              <Text style={{ color: colores.gris, fontSize: tam(13) }}>{t('o')}</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colores.borde }} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: ocupado }}
              style={[estilos.botonSecundario, estilos.fila, { gap: 10, marginTop: 18, opacity: ocupado ? 0.6 : 1 }]}
              onPress={google}
            >
              <Ionicons name="logo-google" size={20} color={colores.texto} />
              <Text style={estilos.botonSecundarioTexto}>{t('Continuar con Google')}</Text>
            </Pressable>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          style={{ marginTop: 18, alignItems: 'center', padding: 6 }}
          onPress={cambiarModo}
        >
          <Text style={{ color: colores.verde, fontWeight: '600' }}>
            {t(modo === 'entrar' ? 'No tengo cuenta, quiero registrarme' : 'Ya tengo cuenta, quiero entrar')}
          </Text>
        </Pressable>
        <Pressable
          style={{ marginTop: 8, alignItems: 'center', padding: 6 }}
          onPress={() => setVerLegal(true)}
          accessibilityRole="link"
        >
          <Text style={{ color: colores.gris, textDecorationLine: 'underline' }}>{t('Privacidad y aviso legal')}</Text>
        </Pressable>
        {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
