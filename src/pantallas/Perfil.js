import { Modal, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { useDatos } from '../datos';
import Admin from './Admin';
import { IDIOMAS, t } from '../idioma';
import { programarAvisos } from '../avisos';
import { esModoSencillo, textoDe } from '../modo';
import TarjetaFoto from './perfil/TarjetaFoto';
import TarjetaNombre from './perfil/TarjetaNombre';
import TarjetaOpciones from './perfil/TarjetaOpciones';
import TarjetaAvisos from './perfil/TarjetaAvisos';
import TarjetaContrasena from './perfil/TarjetaContrasena';
import TarjetaUbicacion from './perfil/TarjetaUbicacion';
import TarjetaPrivacidad from './perfil/TarjetaPrivacidad';

export default function Perfil({ onCerrar, incrustado }) {
  const { usuario, esAdmin, salir, cambiarIdioma, cambiarTema, cambiarTexto, cambiarModo } = useCuenta();
  const { datos } = useDatos();
  const conGoogle = usuario.proveedor === 'google';
  const e = crearEstilos(incrustado);

  function quitarAvisos() {
    if (usuario.avisos) programarAvisos(datos, false).catch(() => {});
  }

  function salirDeLaCuenta() {
    quitarAvisos();
    salir();
  }

  const contenido = (
    <ScrollView style={e.pantalla} contentContainerStyle={e.contenido}>
      {incrustado ? null : (
        <Pressable accessibilityRole="button" onPress={onCerrar} hitSlop={10} style={e.volver}>
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={e.volverTexto}>{t('Volver')}</Text>
        </Pressable>
      )}
      <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
        {t('Mi cuenta')}
      </Text>

      <TarjetaFoto />
      <TarjetaNombre />
      <TarjetaOpciones
        titulo={t('Idioma de la app')}
        opciones={IDIOMAS}
        valor={usuario.idioma || 'es'}
        onCambiar={(i) => cambiarIdioma(usuario.id, i)}
      />
      <TarjetaOpciones
        titulo={t('Modo de la app')}
        texto={t('El modo sencillo enseña solo lo básico, con letras y botones grandes.')}
        opciones={[
          { id: 'sencillo', texto: t('Sencillo') },
          { id: 'completo', texto: t('Completo') },
        ]}
        valor={esModoSencillo(usuario) ? 'sencillo' : 'completo'}
        onCambiar={(v) => cambiarModo(usuario.id, v)}
      />
      <TarjetaOpciones
        titulo={t('Apariencia')}
        opciones={[
          { id: 'sistema', texto: t('Como el sistema') },
          { id: 'claro', texto: t('Claro') },
          { id: 'oscuro', texto: t('Oscuro') },
        ]}
        valor={usuario.tema || 'sistema'}
        onCambiar={(v) => cambiarTema(usuario.id, v)}
      />
      <TarjetaOpciones
        titulo={t('Tamaño del texto')}
        texto={t('Agranda las letras de toda la app.')}
        opciones={[
          { id: 'normal', texto: t('Normal') },
          { id: 'grande', texto: t('Grande') },
          { id: 'enorme', texto: t('Muy grande') },
        ]}
        valor={textoDe(usuario)}
        onCambiar={(v) => cambiarTexto(usuario.id, v)}
      />
      <TarjetaAvisos />
      {conGoogle ? null : <TarjetaContrasena />}
      <TarjetaUbicacion />
      <TarjetaPrivacidad onBorrada={quitarAvisos} />

      {esAdmin ? <Admin /> : null}

      <Pressable accessibilityRole="button" style={e.salir} onPress={salirDeLaCuenta}>
        <Ionicons name="log-out-outline" size={20} color={colores.blanco} />
        <Text style={estilos.botonTexto}>{t('Cerrar sesión')}</Text>
      </Pressable>
    </ScrollView>
  );

  if (incrustado) return contenido;
  return (
    <Modal aria-label={t('Mi cuenta')} visible animationType="none" onRequestClose={onCerrar}>
      {contenido}
    </Modal>
  );
}

function crearEstilos(incrustado) {
  return StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    contenido: {
      width: '100%',
      maxWidth: 900,
      alignSelf: 'center',
      padding: 16,
      paddingTop: incrustado ? 24 : 48,
      paddingBottom: 40,
    },
    volver: { ...estilos.fila, marginBottom: 8, alignSelf: 'flex-start' },
    volverTexto: { color: colores.verde, fontSize: tam(14) },
    salir: { ...estilos.boton, ...estilos.fila, gap: 8, backgroundColor: colores.rojo, marginTop: 10 },
  });
}
