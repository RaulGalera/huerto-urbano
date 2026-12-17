import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import FotoPerfil from '../../componentes/FotoPerfil';
import { colores, estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { useDatos } from '../../datos';
import { elegirFoto, mensajeFoto, puedeUsarCamara } from '../../fotos';
import { t } from '../../idioma';
import Aviso from './Aviso';
import { crearEstilos } from './estilos';

export default function TarjetaFoto() {
  const { usuario, esAdmin, cambiarFoto } = useCuenta();
  const { subirFoto, quitarFoto } = useDatos();
  const [aviso, setAviso] = useState(null);
  const conGoogle = usuario.proveedor === 'google';
  const e = crearEstilos();

  async function nuevaFoto(camara) {
    setAviso(null);
    try {
      const datosFoto = await elegirFoto({ camara, cuadrada: true });
      if (!datosFoto) return;
      const anterior = usuario.foto;
      const id = subirFoto(datosFoto);
      const error = await cambiarFoto(usuario.id, id);
      if (error) {
        quitarFoto(id);
        setAviso({ texto: t(error), color: colores.rojo });
        return;
      }
      if (anterior) quitarFoto(anterior);
      setAviso({ texto: t('Foto de perfil guardada'), color: colores.verde });
    } catch (err) {
      setAviso({ texto: t(mensajeFoto(err, camara)), color: colores.rojo });
    }
  }

  async function borrarFoto() {
    const anterior = usuario.foto;
    const error = await cambiarFoto(usuario.id, '');
    if (error) {
      setAviso({ texto: t(error), color: colores.rojo });
      return;
    }
    quitarFoto(anterior);
    setAviso({ texto: t('Foto de perfil quitada'), color: colores.verde });
  }

  return (
    <View style={estilos.tarjeta}>
      <View style={e.filaHueco}>
        <FotoPerfil tamano={72} icono="person-circle" etiqueta={t('Foto de perfil de') + ' ' + usuario.nombre} />
        <View style={e.lleno}>
          <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
            {usuario.nombre}
          </Text>
          <Text style={estilos.tarjetaTexto}>
            {conGoogle ? 'Google' : '@' + usuario.usuario} - {t(esAdmin ? 'Administrador' : 'Usuario')}
          </Text>
        </View>
      </View>
      <View style={e.botones}>
        <Pressable accessibilityRole="button" style={e.botonIcono} onPress={() => nuevaFoto(false)}>
          <Ionicons name="images-outline" size={18} color={colores.verde} />
          <Text style={estilos.botonSecundarioTexto}>
            {t(usuario.foto ? 'Cambiar foto de perfil' : 'Poner foto de perfil')}
          </Text>
        </Pressable>
        {puedeUsarCamara() ? (
          <Pressable accessibilityRole="button" style={e.botonIcono} onPress={() => nuevaFoto(true)}>
            <Ionicons name="camera-outline" size={18} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>{t('Hacer foto')}</Text>
          </Pressable>
        ) : null}
        {usuario.foto ? (
          <Pressable accessibilityRole="button" style={[e.botonIcono, e.botonPeligro]} onPress={borrarFoto}>
            <Ionicons name="trash-outline" size={18} color={colores.rojo} />
            <Text style={[estilos.botonSecundarioTexto, e.textoPeligro]}>{t('Quitar foto')}</Text>
          </Pressable>
        ) : null}
      </View>
      <Aviso aviso={aviso} />
    </View>
  );
}
