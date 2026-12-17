import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { t } from '../../idioma';
import Aviso from './Aviso';
import { crearEstilos } from './estilos';

export default function TarjetaContrasena() {
  const { usuario, cambiarContrasena } = useCuenta();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [aviso, setAviso] = useState(null);
  const e = crearEstilos();

  async function guardar() {
    setAviso({ texto: t('Guardando...'), color: colores.gris });
    const error = await cambiarContrasena(usuario.id, actual, nueva);
    setAviso(
      error ? { texto: t(error), color: colores.rojo } : { texto: t('Contraseña cambiada'), color: colores.verde },
    );
    if (!error) {
      setActual('');
      setNueva('');
    }
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Cambiar contraseña')}
      </Text>
      <Text style={estilos.etiqueta}>{t('Contraseña actual')}</Text>
      <TextInput
        accessibilityLabel={t('Contraseña actual')}
        style={estilos.input}
        value={actual}
        onChangeText={setActual}
        secureTextEntry
        autoCapitalize="none"
      />
      <Text style={estilos.etiqueta}>{t('Contraseña nueva')}</Text>
      <TextInput
        accessibilityLabel={t('Contraseña nueva')}
        style={estilos.input}
        value={nueva}
        onChangeText={setNueva}
        secureTextEntry
        autoCapitalize="none"
      />
      <Aviso aviso={aviso} />
      <Pressable accessibilityRole="button" style={e.boton} onPress={guardar}>
        <Text style={estilos.botonSecundarioTexto}>{t('Guardar contraseña')}</Text>
      </Pressable>
    </View>
  );
}
