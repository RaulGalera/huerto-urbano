import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { esModoSencillo, ICONOS } from '../modo';
import { useEscritorio } from '../ancho';
import { useDatos } from '../datos';
import { t } from '../idioma';
import { direccionWeb } from '../enlaces';
import Guia from './Guia';
import Plano from './Plano';
import Calendario from './Calendario';
import Cantidades from './Cantidades';
import Diario from './Diario';
import Etiquetas from './Etiquetas';
import Ods from './Ods';
import Compartir from './Compartir';

function Opcion({ icono, titulo, texto, onPress }) {
  const { escritorio } = useEscritorio();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={Platform.OS === 'web' ? undefined : titulo}
      onPress={onPress}
      style={({ hovered, pressed }) => [
        estilos.tarjeta,
        estilos.fila,
        { gap: 14, opacity: pressed ? 0.7 : 1 },
        escritorio ? { flexBasis: '45%', flexGrow: 1 } : null,
        hovered ? { borderColor: colores.verde } : null,
      ]}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          backgroundColor: colores.verdeClaro,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icono} size={28} color={colores.verde} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[estilos.tarjetaTitulo, { fontSize: tam(17) }]}>{titulo}</Text>
        <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), marginTop: 2 }]}>{texto}</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={colores.gris} />
    </Pressable>
  );
}

function Grupo({ titulo, children }) {
  const { escritorio } = useEscritorio();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[estilos.subtitulo, { marginBottom: 10 }]} accessibilityRole="header" aria-level={2}>
        {titulo}
      </Text>
      <View style={escritorio ? { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 } : null}>{children}</View>
    </View>
  );
}

export default function Mas({ onPerfil, onIr }) {
  const { usuario, cambiarModo, nube } = useCuenta();
  const { datos, huerto } = useDatos();
  const sencillo = esModoSencillo(usuario);
  const conSemillas = !huerto && (!sencillo || datos.semillas.length > 0);
  const [guia, setGuia] = useState(false);
  const [plano, setPlano] = useState(false);
  const [calendario, setCalendario] = useState(false);
  const [cantidades, setCantidades] = useState(false);
  const [diario, setDiario] = useState(false);
  const [etiquetas, setEtiquetas] = useState(false);
  const [ods, setOds] = useState(false);
  const [compartir, setCompartir] = useState(false);

  const opcionPlano = (
    <Opcion
      icono={ICONOS.plano + '-outline'}
      titulo={t('Plano del huerto')}
      texto={t('Dibuja dónde va cada planta y mira cuáles se llevan bien.')}
      onPress={() => setPlano(true)}
    />
  );
  const opcionSemillas = conSemillas ? (
    <Opcion
      icono={ICONOS.semillas + '-outline'}
      titulo={t('Mis semillas')}
      texto={t('Los sobres que tienes en casa, cuáles puedes sembrar ya y cuáles caducan.')}
      onPress={() => onIr('semillas')}
    />
  ) : null;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}
    >
      <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
        {t('Más')}
      </Text>
      {sencillo ? null : (
        <Grupo titulo={t('Planificar')}>
          {opcionPlano}
          <Opcion
            icono={ICONOS.calendario + '-outline'}
            titulo={t('Calendario del año')}
            texto={t('Qué meses tendrás cosecha y cuándo se siembra cada cultivo.')}
            onPress={() => setCalendario(true)}
          />
          <Opcion
            icono={ICONOS.cantidades + '-outline'}
            titulo={t('¿Cuánto siembro?')}
            texto={t('Cuántas plantas poner según los que sois en casa, y si te caben.')}
            onPress={() => setCantidades(true)}
          />
          {opcionSemillas}
        </Grupo>
      )}
      <Grupo titulo={t('Mi huerto')}>
        {sencillo ? (
          <Opcion
            icono={ICONOS.parcelas + '-outline'}
            titulo={t('Parcelas')}
            texto={t('Tus bancales y macetas, y los sensores si tienes.')}
            onPress={() => onIr('parcelas')}
          />
        ) : null}
        <Opcion
          icono={ICONOS.temporadas + '-outline'}
          titulo={t('Temporadas')}
          texto={t('Primavera, verano... y lo que sacaste en cada una.')}
          onPress={() => onIr('temporadas')}
        />
        <Opcion
          icono={ICONOS.plagas + '-outline'}
          titulo={t('Plagas y tratamientos')}
          texto={t('Averigua qué le pasa a una planta y apunta si el remedio funcionó.')}
          onPress={() => onIr('plagas')}
        />
        {sencillo ? opcionSemillas : null}
        {sencillo ? opcionPlano : null}
        {!sencillo ? (
          <Opcion
            icono={ICONOS.diario + '-outline'}
            titulo={t('Diario del huerto')}
            texto={t('Lo que ha pasado día a día, con tus fotos, y tus logros.')}
            onPress={() => setDiario(true)}
          />
        ) : null}
        {!sencillo && direccionWeb() ? (
          <Opcion
            icono={ICONOS.etiquetas + '-outline'}
            titulo={t('Etiquetas de las parcelas')}
            texto={t('Un código QR para cada bancal: lo escaneas y ves qué hay plantado.')}
            onPress={() => setEtiquetas(true)}
          />
        ) : null}
        {nube ? (
          <Opcion
            icono={ICONOS.compartir + '-outline'}
            titulo={t('Huerto compartido')}
            texto={t('Invita a otras personas a tu huerto o únete al de alguien con un código.')}
            onPress={() => setCompartir(true)}
          />
        ) : null}
        {sencillo ? (
          <Opcion
            icono={ICONOS.estadisticas + '-outline'}
            titulo={t('Estadísticas y dinero')}
            texto={t('El tiempo, las gráficas y el beneficio de la temporada.')}
            onPress={() => onIr('resumen')}
          />
        ) : null}
      </Grupo>
      <Grupo titulo={t('Aprender')}>
        <Opcion
          icono={ICONOS.guia + '-outline'}
          titulo={t('Guía de cultivos')}
          texto={t('Consejos para principiantes y una ficha de cada cultivo.')}
          onPress={() => setGuia(true)}
        />
        <Opcion
          icono={ICONOS.ods + '-outline'}
          titulo={t('Huerto Urbano y los ODS')}
          texto={t('Cómo ayuda tu huerto a los Objetivos de Desarrollo Sostenible.')}
          onPress={() => setOds(true)}
        />
      </Grupo>
      <Grupo titulo={t('Ajustes')}>
        <Opcion
          icono={ICONOS.cuenta + '-outline'}
          titulo={t('Mi cuenta')}
          texto={t('Tu nombre, el tamaño de la letra, los avisos y la contraseña.')}
          onPress={onPerfil}
        />
        <Opcion
          icono={ICONOS.modo + '-outline'}
          titulo={t(sencillo ? 'Cambiar a modo completo' : 'Cambiar a modo sencillo')}
          texto={t(
            sencillo
              ? 'Enseña todas las pestañas y los datos a la vez.'
              : 'Solo lo básico, con letras y botones grandes.',
          )}
          onPress={() => cambiarModo(usuario.id, sencillo ? 'completo' : 'sencillo')}
        />
      </Grupo>
      {guia ? <Guia onCerrar={() => setGuia(false)} /> : null}
      {plano ? (
        <Plano onCerrar={() => setPlano(false)} onCrearParcela={() => onIr('parcelas', true)} onIr={onIr} />
      ) : null}
      {calendario ? <Calendario onCerrar={() => setCalendario(false)} onIr={onIr} /> : null}
      {cantidades ? <Cantidades onCerrar={() => setCantidades(false)} onIr={onIr} /> : null}
      {diario ? <Diario onCerrar={() => setDiario(false)} /> : null}
      {etiquetas ? <Etiquetas onCerrar={() => setEtiquetas(false)} onIr={onIr} /> : null}
      {ods ? <Ods onCerrar={() => setOds(false)} /> : null}
      {compartir ? <Compartir onCerrar={() => setCompartir(false)} /> : null}
    </ScrollView>
  );
}
