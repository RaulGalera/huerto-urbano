import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { useCuenta } from '../cuenta';
import { t } from '../idioma';
import Guia from './Guia';
import Plano from './Plano';
import Ods from './Ods';

function Opcion({ icono, titulo, texto, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={Platform.OS === 'web' ? undefined : titulo}
      onPress={onPress}
      style={({ pressed }) => [estilos.tarjeta, estilos.fila, { gap: 14, opacity: pressed ? 0.7 : 1 }]}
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

export default function Mas({ onPerfil, onIr }) {
  const { usuario, cambiarModo } = useCuenta();
  const [guia, setGuia] = useState(false);
  const [plano, setPlano] = useState(false);
  const [ods, setOds] = useState(false);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}
    >
      <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
        {t('Más')}
      </Text>
      <Opcion
        icono="grid-outline"
        titulo={t('Parcelas')}
        texto={t('Tus bancales y macetas, y los sensores si tienes.')}
        onPress={() => onIr('parcelas')}
      />
      <Opcion
        icono="apps-outline"
        titulo={t('Plano del huerto')}
        texto={t('Dibuja dónde va cada planta y mira cuáles se llevan bien.')}
        onPress={() => setPlano(true)}
      />
      <Opcion
        icono="calendar-outline"
        titulo={t('Temporadas')}
        texto={t('Primavera, verano... y lo que sacaste en cada una.')}
        onPress={() => onIr('temporadas')}
      />
      <Opcion
        icono="stats-chart-outline"
        titulo={t('Estadísticas y dinero')}
        texto={t('El tiempo, las gráficas y el beneficio de la temporada.')}
        onPress={() => onIr('resumen')}
      />
      <Opcion
        icono="book-outline"
        titulo={t('Guía de cultivos')}
        texto={t('Consejos para principiantes y una ficha de cada cultivo.')}
        onPress={() => setGuia(true)}
      />
      <Opcion
        icono="earth-outline"
        titulo={t('Huerto Urbano y los ODS')}
        texto={t('Cómo ayuda tu huerto a los Objetivos de Desarrollo Sostenible.')}
        onPress={() => setOds(true)}
      />
      <Opcion
        icono="person-circle-outline"
        titulo={t('Mi cuenta')}
        texto={t('Tu nombre, el tamaño de la letra, los avisos y la contraseña.')}
        onPress={onPerfil}
      />
      <Opcion
        icono="options-outline"
        titulo={t('Cambiar a modo completo')}
        texto={t('Enseña todas las pestañas y los datos a la vez.')}
        onPress={() => cambiarModo(usuario.id, 'completo')}
      />
      {guia ? <Guia onCerrar={() => setGuia(false)} /> : null}
      {plano ? <Plano onCerrar={() => setPlano(false)} /> : null}
      {ods ? <Ods onCerrar={() => setOds(false)} /> : null}
    </ScrollView>
  );
}
