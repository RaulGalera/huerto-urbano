import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { t } from '../../idioma';
import CampoTexto from '../../componentes/CampoTexto';
import ReglasContrasena from '../../componentes/ReglasContrasena';
import Aviso from './Aviso';
import { crearEstilos } from './estilos';

export default function TarjetaContrasena() {
  const { usuario, cambiarContrasena } = useCuenta();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [ver, setVer] = useState(false);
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
      <CampoTexto
        etiqueta={t('Contraseña actual')}
        icono="lock-closed-outline"
        valor={actual}
        onCambio={setActual}
        secreto
        visible={ver}
        onVer={setVer}
        autoComplete="current-password"
        textContentType="password"
      />
      <CampoTexto
        etiqueta={t('Contraseña nueva')}
        icono="key-outline"
        valor={nueva}
        onCambio={setNueva}
        secreto
        visible={ver}
        autoComplete="new-password"
        textContentType="newPassword"
        onEnviar={guardar}
      />
      <ReglasContrasena texto={nueva} usuario={usuario.usuario} />
      <Aviso aviso={aviso} />
      <Pressable accessibilityRole="button" style={e.boton} onPress={guardar}>
        <Text style={estilos.botonSecundarioTexto}>{t('Guardar contraseña')}</Text>
      </Pressable>
    </View>
  );
}
