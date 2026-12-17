import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { t } from '../../idioma';
import Aviso from './Aviso';
import { crearEstilos } from './estilos';

export default function TarjetaNombre() {
  const { usuario, cambiarNombre } = useCuenta();
  const [nombre, setNombre] = useState(usuario.nombre);
  const [aviso, setAviso] = useState(null);
  const e = crearEstilos();

  async function guardar() {
    setAviso({ texto: t('Guardando...'), color: colores.gris });
    const error = await cambiarNombre(usuario.id, nombre);
    setAviso(error ? { texto: t(error), color: colores.rojo } : { texto: t('Nombre guardado'), color: colores.verde });
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Mis datos')}
      </Text>
      <Text style={estilos.etiqueta}>{t('Nombre')}</Text>
      <TextInput style={estilos.input} value={nombre} onChangeText={setNombre} accessibilityLabel={t('Nombre')} />
      <Aviso aviso={aviso} />
      <Pressable accessibilityRole="button" style={e.boton} onPress={guardar}>
        <Text style={estilos.botonSecundarioTexto}>{t('Guardar nombre')}</Text>
      </Pressable>
    </View>
  );
}
