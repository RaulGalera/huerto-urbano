import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Casilla from '../componentes/Casilla';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { t } from '../idioma';
import Legal from './Legal';

export default function Condiciones() {
  const { usuario, aceptarCondiciones, salir } = useCuenta();
  const [edad, setEdad] = useState(false);
  const [privacidad, setPrivacidad] = useState(false);
  const [error, setError] = useState('');
  const [verLegal, setVerLegal] = useState(false);

  async function aceptar() {
    const fallo = await aceptarCondiciones({ edad, privacidad });
    setError(fallo || '');
  }

  return (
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
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 24,
            backgroundColor: colores.verdeClaro,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="shield-checkmark" size={36} color={colores.verde} />
        </View>
        <Text
          style={[estilos.titulo, { marginTop: 16, marginBottom: 6, textAlign: 'center' }]}
          accessibilityRole="header"
          aria-level={1}
        >
          {t('Antes de empezar')}
        </Text>
        <Text style={[estilos.tarjetaTexto, { fontSize: tam(15), textAlign: 'center' }]}>
          {t('Hola,')} {usuario ? usuario.nombre : ''}.{' '}
          {t(
            usuario && usuario.legal
              ? 'Hemos actualizado la política de privacidad y las condiciones. Léelas y confirma esto para seguir:'
              : 'Para usar la app necesitamos que confirmes esto:',
          )}
        </Text>
      </View>
      <Casilla marcada={edad} onCambiar={setEdad} texto={t('Tengo 14 años o más')} />
      <Casilla
        marcada={privacidad}
        onCambiar={setPrivacidad}
        texto={t('He leído y acepto la política de privacidad y las condiciones de uso')}
      />
      <Pressable style={{ marginTop: 10, padding: 6 }} onPress={() => setVerLegal(true)} accessibilityRole="link">
        <Text style={{ color: colores.verde, textDecorationLine: 'underline' }}>{t('Privacidad y aviso legal')}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 14 }}>
          {t(error)}
        </Text>
      ) : null}
      <Pressable accessibilityRole="button" style={[estilos.boton, { marginTop: 24 }]} onPress={aceptar}>
        <Text style={estilos.botonTexto}>{t('Aceptar y entrar')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={[estilos.botonSecundario, { marginTop: 12 }]} onPress={salir}>
        <Text style={estilos.botonSecundarioTexto}>{t('Salir')}</Text>
      </Pressable>
      {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
    </ScrollView>
  );
}
