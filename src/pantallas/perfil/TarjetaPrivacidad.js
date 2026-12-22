import { useState } from 'react';
import { Alert, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { t } from '../../idioma';
import Legal from '../Legal';
import Ods from '../Ods';
import { crearEstilos } from './estilos';

export default function TarjetaPrivacidad({ onBorrada }) {
  const { usuario, borrarMiCuenta } = useCuenta();
  const [clave, setClave] = useState('');
  const [aviso, setAviso] = useState('');
  const [verLegal, setVerLegal] = useState(false);
  const [verOds, setVerOds] = useState(false);
  const conGoogle = usuario.proveedor === 'google';
  const e = crearEstilos();

  function borrarCuenta() {
    const pregunta = t('Se borrará tu cuenta y todos tus datos. No se puede deshacer. ¿Continuar?');
    const hacer = async () => {
      setAviso(t('Borrando...'));
      const error = await borrarMiCuenta(clave);
      if (error) setAviso(t(error));
      else onBorrada();
    };
    if (Platform.OS === 'web') {
      if (window.confirm(pregunta)) hacer();
    } else {
      Alert.alert(t('Borrar mi cuenta'), pregunta, [
        { text: t('Cancelar'), style: 'cancel' },
        { text: t('Borrar'), style: 'destructive', onPress: hacer },
      ]);
    }
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Privacidad')}
      </Text>
      <Pressable style={e.botonConIcono} onPress={() => setVerLegal(true)} accessibilityRole="button">
        <Ionicons name="shield-checkmark-outline" size={18} color={colores.verde} />
        <Text style={estilos.botonSecundarioTexto}>{t('Privacidad y aviso legal')}</Text>
      </Pressable>
      <Pressable style={e.botonConIcono} onPress={() => setVerOds(true)} accessibilityRole="button">
        <Ionicons name="earth-outline" size={18} color={colores.verde} />
        <Text style={estilos.botonSecundarioTexto}>{t('Huerto Urbano y los ODS')}</Text>
      </Pressable>
      {usuario.invitado ? null : (
        <>
          {conGoogle ? (
            <Text style={e.textoSeparado}>
              {t(
                'Entras con Google. Al borrar la cuenta se borran tus datos de Huerto Urbano, no tu cuenta de Google.',
              )}
            </Text>
          ) : (
            <>
              <Text style={e.etiquetaSeparada}>{t('Para borrar tu cuenta escribe tu contraseña')}</Text>
              <TextInput
                style={estilos.input}
                value={clave}
                onChangeText={setClave}
                secureTextEntry
                autoCapitalize="none"
                accessibilityLabel={t('Contraseña')}
              />
            </>
          )}
          {aviso ? (
            <Text accessibilityRole="alert" style={[e.textoPeligro, e.aviso]}>
              {aviso}
            </Text>
          ) : null}
          <Pressable style={[e.botonConIcono, e.botonPeligro]} onPress={borrarCuenta} accessibilityRole="button">
            <Ionicons name="trash-outline" size={18} color={colores.rojo} />
            <Text style={[estilos.botonSecundarioTexto, e.textoPeligro]}>{t('Borrar mi cuenta')}</Text>
          </Pressable>
        </>
      )}
      {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
      {verOds ? <Ods onCerrar={() => setVerOds(false)} /> : null}
    </View>
  );
}
