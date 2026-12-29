import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import MarcoEntrada from '../componentes/MarcoEntrada';
import Casilla from '../componentes/Casilla';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { t } from '../idioma';
import { Legal } from './aparte';

export default function Condiciones() {
  const { usuario, aceptarCondiciones, salir } = useCuenta();
  const [edad, setEdad] = useState(false);
  const [privacidad, setPrivacidad] = useState(false);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [verLegal, setVerLegal] = useState(false);

  async function aceptar() {
    if (ocupado) return;
    setOcupado(true);
    const fallo = await aceptarCondiciones({ edad, privacidad });
    setOcupado(false);
    setError(fallo || '');
  }

  return (
    <MarcoEntrada bajo>
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <Text
          style={[estilos.titulo, { marginTop: 6, marginBottom: 6, textAlign: 'center' }]}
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
      <Pressable
        style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginLeft: 34 }}
        onPress={() => setVerLegal(true)}
        accessibilityRole="link"
      >
        <Text style={{ color: colores.verde, textDecorationLine: 'underline' }}>{t('Privacidad y aviso legal')}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 14 }}>
          {t(error)}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: ocupado }}
        style={[estilos.boton, { marginTop: 24, opacity: ocupado ? 0.6 : 1 }]}
        onPress={aceptar}
      >
        {ocupado ? (
          <ActivityIndicator color={colores.blanco} />
        ) : (
          <Text style={estilos.botonTexto}>{t('Aceptar y entrar')}</Text>
        )}
      </Pressable>
      <Pressable accessibilityRole="button" style={[estilos.botonSecundario, { marginTop: 12 }]} onPress={salir}>
        <Text style={estilos.botonSecundarioTexto}>{t('Salir')}</Text>
      </Pressable>
      {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
    </MarcoEntrada>
  );
}
