import { useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { useDatos } from '../datos';
import { buscarCiudad, CIUDAD_POR_DEFECTO } from '../tiempo';
import { AVISO_CODIGO, pareceCodigo } from '../seguro';
import { ubicacionActual } from '../ubicacion';
import Admin from './Admin';
import { IDIOMAS, t } from '../idioma';
import Chips from '../componentes/Chips';
import Legal from './Legal';
import Ods from './Ods';
import { HORA_AVISO, pedirPermiso, probarAviso, programarAvisos } from '../avisos';
import { esModoSencillo, textoDe } from '../modo';
import FotoPerfil from '../componentes/FotoPerfil';
import { elegirFoto, puedeUsarCamara } from '../fotos';

export default function Perfil({ onCerrar, incrustado }) {
  const {
    usuario,
    esAdmin,
    salir,
    cambiarContrasena,
    cambiarIdioma,
    cambiarTema,
    cambiarTexto,
    cambiarModo,
    cambiarAvisos,
    cambiarNombre,
    cambiarFoto,
    borrarMiCuenta,
  } = useCuenta();
  const conGoogle = usuario.proveedor === 'google';
  const [nombre, setNombre] = useState(usuario.nombre);
  const [avisoNombre, setAvisoNombre] = useState(null);
  const [claveBorrar, setClaveBorrar] = useState('');
  const [avisoBorrar, setAvisoBorrar] = useState('');
  const [verLegal, setVerLegal] = useState(false);
  const [verOds, setVerOds] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [avisoRiego, setAvisoRiego] = useState('');
  const { datos, guardarAjustes, subirFoto, quitarFoto } = useDatos();
  const [avisoFoto, setAvisoFoto] = useState(null);
  const ciudad = (datos.ajustes && datos.ajustes.ciudad) || null;
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [avisoCiudad, setAvisoCiudad] = useState('');

  async function usarGps() {
    setAvisoCiudad(t('Buscando tu ubicación...'));
    try {
      const u = await ubicacionActual();
      guardarAjustes({ ciudad: u });
      setResultados([]);
      setAvisoCiudad(t('Ubicación guardada:') + ' ' + u.nombre);
    } catch (e) {
      setAvisoCiudad(t('No se pudo usar el GPS. Revisa el permiso de ubicación.'));
    }
  }

  async function buscar() {
    if (busqueda.trim().length < 2) return;
    if (pareceCodigo(busqueda)) {
      setAvisoCiudad(t('Ubicación del huerto') + ' ' + t(AVISO_CODIGO));
      return;
    }
    setAvisoCiudad(t('Buscando...'));
    try {
      const lista = await buscarCiudad(busqueda);
      setResultados(lista);
      setAvisoCiudad(lista.length ? '' : t('No se ha encontrado esa ciudad'));
    } catch (e) {
      setAvisoCiudad(t('No se pudo buscar. Revisa la conexión.'));
    }
  }

  async function nuevaFoto(camara) {
    setAvisoFoto(null);
    try {
      const datosFoto = await elegirFoto({ camara, cuadrada: true });
      if (!datosFoto) return;
      const anterior = usuario.foto;
      const id = subirFoto(datosFoto);
      const error = await cambiarFoto(usuario.id, id);
      if (error) {
        quitarFoto(id);
        setAvisoFoto({ texto: t(error), color: colores.rojo });
        return;
      }
      if (anterior) quitarFoto(anterior);
      setAvisoFoto({ texto: t('Foto de perfil guardada'), color: colores.verde });
    } catch {
      setAvisoFoto({
        texto: t(camara ? 'No se pudo usar la cámara. Revisa el permiso.' : 'No se pudo abrir la foto'),
        color: colores.rojo,
      });
    }
  }

  async function borrarFoto() {
    const anterior = usuario.foto;
    const error = await cambiarFoto(usuario.id, '');
    if (error) {
      setAvisoFoto({ texto: t(error), color: colores.rojo });
      return;
    }
    quitarFoto(anterior);
    setAvisoFoto({ texto: t('Foto de perfil quitada'), color: colores.verde });
  }

  async function guardarNombre() {
    setAvisoNombre({ texto: t('Guardando...'), color: colores.gris });
    const error = await cambiarNombre(usuario.id, nombre);
    setAvisoNombre(
      error ? { texto: t(error), color: colores.rojo } : { texto: t('Nombre guardado'), color: colores.verde },
    );
  }

  function quitarAvisos() {
    if (usuario.avisos) programarAvisos(datos, false).catch(() => {});
  }

  function salirDeLaCuenta() {
    quitarAvisos();
    salir();
  }

  function borrarCuenta() {
    const pregunta = t('Se borrará tu cuenta y todos tus datos. No se puede deshacer. ¿Continuar?');
    const hacer = async () => {
      setAvisoBorrar(t('Borrando...'));
      const error = await borrarMiCuenta(claveBorrar);
      if (error) setAvisoBorrar(t(error));
      else quitarAvisos();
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

  async function guardarContrasena() {
    setMensaje({ texto: t('Guardando...'), color: colores.gris });
    const error = await cambiarContrasena(usuario.id, actual, nueva);
    setMensaje(
      error ? { texto: t(error), color: colores.rojo } : { texto: t('Contraseña cambiada'), color: colores.verde },
    );
    if (!error) {
      setActual('');
      setNueva('');
    }
  }

  async function cambiarRiego(valor) {
    setAvisoRiego('');
    if (valor === 'no') {
      cambiarAvisos(usuario.id, false);
      return;
    }
    try {
      const permitido = await pedirPermiso();
      if (permitido) cambiarAvisos(usuario.id, true);
      else setAvisoRiego(t('Sin permiso para mostrar avisos. Actívalo en los ajustes del móvil.'));
    } catch (e) {
      setAvisoRiego(t('No se pudieron activar los avisos.') + ' ' + String((e && e.message) || e));
    }
  }

  async function probarRiego() {
    try {
      await probarAviso(datos);
      setAvisoRiego(t('Te llegará un aviso en unos segundos.'));
    } catch (e) {
      setAvisoRiego(t('No se pudieron activar los avisos.') + ' ' + String((e && e.message) || e));
    }
  }

  const contenido = (
    <ScrollView
      style={{ flex: 1, backgroundColor: colores.fondo }}
      contentContainerStyle={{
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        padding: 16,
        paddingTop: incrustado ? 24 : 48,
        paddingBottom: 40,
      }}
    >
      {incrustado ? null : (
        <Pressable
          accessibilityRole="button"
          onPress={onCerrar}
          hitSlop={10}
          style={[estilos.fila, { marginBottom: 8, alignSelf: 'flex-start' }]}
        >
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={{ color: colores.verde, fontSize: tam(14) }}>{t('Volver')}</Text>
        </Pressable>
      )}
      <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
        {t('Mi cuenta')}
      </Text>

      <View style={estilos.tarjeta}>
        <View style={[estilos.fila, { gap: 12 }]}>
          <FotoPerfil tamano={72} icono="person-circle" etiqueta={t('Foto de perfil de') + ' ' + usuario.nombre} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
              {usuario.nombre}
            </Text>
            <Text style={estilos.tarjetaTexto}>
              {conGoogle ? 'Google' : '@' + usuario.usuario} - {t(esAdmin ? 'Administrador' : 'Usuario')}
            </Text>
          </View>
        </View>
        <View style={[estilos.fila, { gap: 10, flexWrap: 'wrap', marginTop: 12 }]}>
          <Pressable
            accessibilityRole="button"
            style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
            onPress={() => nuevaFoto(false)}
          >
            <Ionicons name="images-outline" size={18} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>
              {t(usuario.foto ? 'Cambiar foto de perfil' : 'Poner foto de perfil')}
            </Text>
          </Pressable>
          {puedeUsarCamara() ? (
            <Pressable
              accessibilityRole="button"
              style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
              onPress={() => nuevaFoto(true)}
            >
              <Ionicons name="camera-outline" size={18} color={colores.verde} />
              <Text style={estilos.botonSecundarioTexto}>{t('Hacer foto')}</Text>
            </Pressable>
          ) : null}
          {usuario.foto ? (
            <Pressable
              accessibilityRole="button"
              style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1, borderColor: colores.rojo }]}
              onPress={borrarFoto}
            >
              <Ionicons name="trash-outline" size={18} color={colores.rojo} />
              <Text style={[estilos.botonSecundarioTexto, { color: colores.rojo }]}>{t('Quitar foto')}</Text>
            </Pressable>
          ) : null}
        </View>
        {avisoFoto ? (
          <Text role="status" aria-live="polite" style={{ color: avisoFoto.color, marginTop: 8 }}>
            {avisoFoto.texto}
          </Text>
        ) : null}
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Mis datos')}
        </Text>
        <Text style={estilos.etiqueta}>{t('Nombre')}</Text>
        <TextInput style={estilos.input} value={nombre} onChangeText={setNombre} accessibilityLabel={t('Nombre')} />
        {avisoNombre ? (
          <Text role="status" aria-live="polite" style={{ color: avisoNombre.color, marginTop: 8 }}>
            {avisoNombre.texto}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          style={[estilos.botonSecundario, { marginTop: 12 }]}
          onPress={guardarNombre}
        >
          <Text style={estilos.botonSecundarioTexto}>{t('Guardar nombre')}</Text>
        </Pressable>
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Idioma de la app')}
        </Text>
        <View style={{ marginTop: 10 }}>
          <Chips
            opciones={IDIOMAS}
            valor={usuario.idioma || 'es'}
            onCambiar={(i) => cambiarIdioma(usuario.id, i)}
            abajo={0}
          />
        </View>
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Modo de la app')}
        </Text>
        <Text style={estilos.tarjetaTexto}>
          {t('El modo sencillo enseña solo lo básico, con letras y botones grandes.')}
        </Text>
        <View style={{ marginTop: 10 }}>
          <Chips
            opciones={[
              { id: 'sencillo', texto: t('Sencillo') },
              { id: 'completo', texto: t('Completo') },
            ]}
            valor={esModoSencillo(usuario) ? 'sencillo' : 'completo'}
            onCambiar={(v) => cambiarModo(usuario.id, v)}
            abajo={0}
          />
        </View>
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Apariencia')}
        </Text>
        <View style={{ marginTop: 10 }}>
          <Chips
            opciones={[
              { id: 'sistema', texto: t('Como el sistema') },
              { id: 'claro', texto: t('Claro') },
              { id: 'oscuro', texto: t('Oscuro') },
            ]}
            valor={usuario.tema || 'sistema'}
            onCambiar={(v) => cambiarTema(usuario.id, v)}
            abajo={0}
          />
        </View>
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Tamaño del texto')}
        </Text>
        <Text style={estilos.tarjetaTexto}>{t('Agranda las letras de toda la app.')}</Text>
        <View style={{ marginTop: 10 }}>
          <Chips
            opciones={[
              { id: 'normal', texto: t('Normal') },
              { id: 'grande', texto: t('Grande') },
              { id: 'enorme', texto: t('Muy grande') },
            ]}
            valor={textoDe(usuario)}
            onCambiar={(v) => cambiarTexto(usuario.id, v)}
            abajo={0}
          />
        </View>
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Avisos de riego')}
        </Text>
        <Text style={estilos.tarjetaTexto}>
          {Platform.OS === 'web'
            ? t('Los avisos solo funcionan en el móvil.')
            : t('Te avisamos a las') +
              ' ' +
              HORA_AVISO +
              ':00 ' +
              t('si una parcela lleva más días sin regar de lo que piden sus cultivos en esta época del año.')}
        </Text>
        {Platform.OS === 'web' ? null : (
          <View style={{ marginTop: 10 }}>
            <Chips
              opciones={[
                { id: 'no', texto: t('Desactivados') },
                { id: 'si', texto: t('Activados') },
              ]}
              valor={usuario.avisos ? 'si' : 'no'}
              onCambiar={cambiarRiego}
              abajo={0}
            />
            {usuario.avisos ? (
              <Pressable
                accessibilityRole="button"
                style={[estilos.botonSecundario, { marginTop: 12 }]}
                onPress={probarRiego}
              >
                <Text style={estilos.botonSecundarioTexto}>{t('Probar aviso')}</Text>
              </Pressable>
            ) : null}
            {avisoRiego ? (
              <Text role="status" aria-live="polite" style={[estilos.tarjetaTexto, { marginTop: 10 }]}>
                {avisoRiego}
              </Text>
            ) : null}
          </View>
        )}
      </View>

      {conGoogle ? null : (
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
          {mensaje ? (
            <Text role="status" aria-live="polite" style={{ color: mensaje.color, marginTop: 10 }}>
              {mensaje.texto}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            style={[estilos.botonSecundario, { marginTop: 14 }]}
            onPress={guardarContrasena}
          >
            <Text style={estilos.botonSecundarioTexto}>{t('Guardar contraseña')}</Text>
          </Pressable>
        </View>
      )}

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Ubicación del huerto')}
        </Text>
        <Text style={estilos.tarjetaTexto}>
          {t('Se usa para el tiempo y la lluvia. Ahora:')}{' '}
          {ciudad ? ciudad.nombre + (ciudad.gps ? ' (GPS)' : '') : CIUDAD_POR_DEFECTO.nombre + ' ' + t('(por defecto)')}
        </Text>
        <View style={[estilos.fila, { gap: 8, marginTop: 10 }]}>
          <TextInput
            style={[estilos.input, { flex: 1 }]}
            value={busqueda}
            onChangeText={setBusqueda}
            onSubmitEditing={buscar}
            accessibilityLabel={t('Ubicación del huerto')}
            placeholder={t('Ej: Valencia')}
            placeholderTextColor={colores.gris}
          />
          <Pressable
            style={[estilos.boton, { paddingHorizontal: 14, minHeight: 44 }]}
            onPress={buscar}
            accessibilityRole="button"
            accessibilityLabel={t('Buscar')}
          >
            <Ionicons name="search" size={20} color={colores.blanco} />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          style={[estilos.botonSecundario, estilos.fila, { gap: 8, marginTop: 10 }]}
          onPress={usarGps}
        >
          <Ionicons name="navigate-outline" size={18} color={colores.verde} />
          <Text style={estilos.botonSecundarioTexto}>{t('Usar mi ubicación (GPS)')}</Text>
        </Pressable>
        {avisoCiudad ? (
          <Text role="status" aria-live="polite" style={[estilos.tarjetaTexto, { marginTop: 8 }]}>
            {avisoCiudad}
          </Text>
        ) : null}
        {resultados.map((c) => (
          <Pressable
            accessibilityRole="button"
            key={c.latitud + ',' + c.longitud}
            style={[estilos.fila, { gap: 8, paddingVertical: 10 }]}
            onPress={() => {
              guardarAjustes({ ciudad: { nombre: c.nombre, latitud: c.latitud, longitud: c.longitud } });
              setResultados([]);
              setBusqueda('');
              setAvisoCiudad(t('Ubicación guardada:') + ' ' + c.nombre);
            }}
          >
            <Ionicons name="location-outline" size={18} color={colores.verde} />
            <Text style={{ color: colores.texto }}>
              {c.nombre} <Text style={{ color: colores.gris }}>{c.detalle}</Text>
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={estilos.tarjeta}>
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {t('Privacidad')}
        </Text>
        <Pressable
          style={[estilos.botonSecundario, estilos.fila, { gap: 8, marginTop: 10 }]}
          onPress={() => setVerLegal(true)}
          accessibilityRole="button"
        >
          <Ionicons name="shield-checkmark-outline" size={18} color={colores.verde} />
          <Text style={estilos.botonSecundarioTexto}>{t('Privacidad y aviso legal')}</Text>
        </Pressable>
        <Pressable
          style={[estilos.botonSecundario, estilos.fila, { gap: 8, marginTop: 10 }]}
          onPress={() => setVerOds(true)}
          accessibilityRole="button"
        >
          <Ionicons name="earth-outline" size={18} color={colores.verde} />
          <Text style={estilos.botonSecundarioTexto}>{t('Huerto Urbano y los ODS')}</Text>
        </Pressable>
        {conGoogle ? (
          <Text style={[estilos.tarjetaTexto, { marginTop: 16 }]}>
            {t('Entras con Google. Al borrar la cuenta se borran tus datos de Huerto Urbano, no tu cuenta de Google.')}
          </Text>
        ) : (
          <>
            <Text style={[estilos.etiqueta, { marginTop: 16 }]}>
              {t('Para borrar tu cuenta escribe tu contraseña')}
            </Text>
            <TextInput
              style={estilos.input}
              value={claveBorrar}
              onChangeText={setClaveBorrar}
              secureTextEntry
              autoCapitalize="none"
              accessibilityLabel={t('Contraseña')}
            />
          </>
        )}
        {avisoBorrar ? (
          <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 8 }}>
            {avisoBorrar}
          </Text>
        ) : null}
        <Pressable
          style={[estilos.botonSecundario, estilos.fila, { gap: 8, marginTop: 10, borderColor: colores.rojo }]}
          onPress={borrarCuenta}
          accessibilityRole="button"
        >
          <Ionicons name="trash-outline" size={18} color={colores.rojo} />
          <Text style={[estilos.botonSecundarioTexto, { color: colores.rojo }]}>{t('Borrar mi cuenta')}</Text>
        </Pressable>
      </View>
      {verLegal ? <Legal onCerrar={() => setVerLegal(false)} /> : null}
      {verOds ? <Ods onCerrar={() => setVerOds(false)} /> : null}

      {esAdmin ? <Admin /> : null}

      <Pressable
        accessibilityRole="button"
        style={[estilos.boton, estilos.fila, { gap: 8, backgroundColor: colores.rojo, marginTop: 10 }]}
        onPress={salirDeLaCuenta}
      >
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
