import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam } from '../estilos';
import { basicos, fichasGuia } from '../guia';
import { nombreMes } from '../cultivos';
import { idioma, t } from '../idioma';
import Chips from '../componentes/Chips';

const DIFICULTAD = {
  facil: { texto: 'Fácil', hojas: 1 },
  media: { texto: 'Media', hojas: 2 },
  dificil: { texto: 'Difícil', hojas: 3 },
};

const AGUA = { alta: 'Mucha agua', media: 'Agua normal', baja: 'Poca agua' };

function Dato({ icono, texto }) {
  return (
    <View style={[estilos.fila, { gap: 8, marginTop: 6, alignItems: 'flex-start' }]}>
      <Ionicons name={icono} size={16} color={colores.verde} style={{ marginTop: 2 }} />
      <Text style={{ flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) }}>{texto}</Text>
    </View>
  );
}

function Ficha({ f }) {
  const d = DIFICULTAD[f.dificultad];
  return (
    <View style={estilos.tarjeta}>
      <View style={[estilos.fila, { justifyContent: 'space-between', gap: 8 }]}>
        <Text
          style={[estilos.tarjetaTitulo, { flex: 1, fontSize: tam(17), textTransform: 'capitalize' }]}
          accessibilityRole="header"
        >
          {f.nombre}
        </Text>
        <View
          accessible
          accessibilityLabel={t('Dificultad') + ': ' + t(d.texto)}
          style={[
            estilos.fila,
            { gap: 2, backgroundColor: colores.verdeClaro, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
          ]}
        >
          {[1, 2, 3].map((i) => (
            <Ionicons key={i} name={i <= d.hojas ? 'leaf' : 'leaf-outline'} size={12} color={colores.verde} />
          ))}
          <Text style={{ color: colores.verde, fontSize: tam(12), fontWeight: '700', marginLeft: 4 }}>
            {t(d.texto)}
          </Text>
        </View>
      </View>
      <Dato icono="calendar-outline" texto={t('Siembra en') + ' ' + f.meses.map((m) => t(nombreMes(m))).join(', ')} />
      <Dato icono="time-outline" texto={t('Se cosecha en unos') + ' ' + f.dias + ' ' + t('días')} />
      <Dato
        icono={f.sol === 'pleno' ? 'sunny-outline' : 'partly-sunny-outline'}
        texto={t(f.sol === 'pleno' ? 'Pleno sol' : 'Aguanta la semisombra')}
      />
      <Dato icono="water-outline" texto={t(AGUA[f.agua])} />
      <Dato
        icono="resize-outline"
        texto={
          t('Deja') +
          ' ' +
          f.distancia +
          ' cm ' +
          t('entre plantas. En maceta, de') +
          ' ' +
          f.maceta +
          ' cm ' +
          t('de hondo como mínimo.')
        }
      />
      <Dato icono="bulb-outline" texto={f.consejo} />
    </View>
  );
}

export default function Guia({ onCerrar, mes = new Date().getMonth() + 1 }) {
  const [filtro, setFiltro] = useState('todos');
  const lengua = idioma();
  const fichas = fichasGuia(filtro, mes, lengua);
  return (
    <Modal aria-label={t('Guía de cultivos')} visible animationType="none" onRequestClose={onCerrar}>
      <ScrollView
        style={{ flex: 1, backgroundColor: colores.fondo }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: 900,
          alignSelf: 'center',
          padding: 16,
          paddingTop: 48,
          paddingBottom: 40,
        }}
      >
        <Pressable
          onPress={onCerrar}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('Volver')}
          style={[estilos.fila, { marginBottom: 8, alignSelf: 'flex-start' }]}
        >
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={{ color: colores.verde, fontSize: tam(14) }}>{t('Volver')}</Text>
        </Pressable>
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Guía de cultivos')}
        </Text>
        <Text style={{ fontSize: tam(14), color: colores.gris, lineHeight: tam(20), marginBottom: 16 }}>
          {t('Si es tu primer huerto, empieza por aquí: lo básico y una ficha sencilla de cada cultivo.')}
        </Text>

        <Text style={[estilos.tarjetaTitulo, { fontSize: tam(18), marginBottom: 10 }]} accessibilityRole="header">
          {t('Lo básico')}
        </Text>
        {basicos(lengua).map((b) => (
          <View key={b.titulo} style={[estilos.tarjeta, estilos.fila, { gap: 12, alignItems: 'flex-start' }]}>
            <Ionicons name={b.icono} size={22} color={colores.verde} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.tarjetaTitulo}>{b.titulo}</Text>
              <Text style={{ fontSize: tam(14), color: colores.texto, lineHeight: tam(20), marginTop: 4 }}>
                {b.texto}
              </Text>
            </View>
          </View>
        ))}

        <Text
          style={[estilos.tarjetaTitulo, { fontSize: tam(18), marginTop: 10, marginBottom: 10 }]}
          accessibilityRole="header"
        >
          {t('Cultivos')}
        </Text>
        <Chips
          opciones={[
            { id: 'todos', texto: t('Todos') },
            { id: 'faciles', texto: t('Fáciles') },
            { id: 'mes', texto: t('Para sembrar ahora') },
          ]}
          valor={filtro}
          onCambiar={setFiltro}
        />
        {fichas.length ? (
          fichas.map((f) => <Ficha key={f.clave} f={f} />)
        ) : (
          <Text style={estilos.vacio}>{t('Este mes no toca sembrar ninguno de la guía.')}</Text>
        )}
      </ScrollView>
    </Modal>
  );
}
