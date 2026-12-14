import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import Foto from './Foto';
import { colores, estilos, tam } from '../estilos';
import { t } from '../idioma';
import { elegirFoto, MAX_FOTOS, puedeUsarCamara } from '../fotos';

export default function CampoFotos({ valor, onCambio, etiqueta }) {
  const lista = Array.isArray(valor) ? valor : [];
  const [aviso, setAviso] = useState('');
  const lleno = lista.length >= MAX_FOTOS;

  async function anadir(camara) {
    setAviso('');
    try {
      const datos = await elegirFoto({ camara });
      if (datos) onCambio([...lista, { nueva: true, datos }]);
    } catch {
      setAviso(t(camara ? 'No se pudo usar la cámara. Revisa el permiso.' : 'No se pudo abrir la foto'));
    }
  }

  function quitar(i) {
    onCambio(lista.filter((_, j) => j !== i));
  }

  return (
    <View role="group" aria-label={etiqueta}>
      {lista.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          {lista.map((f, i) => {
            const nombre = t('Foto') + ' ' + (i + 1) + ' ' + t('de') + ' ' + lista.length;
            return (
              <View key={typeof f === 'string' ? f : 'n' + i}>
                <Foto
                  id={typeof f === 'string' ? f : null}
                  datos={typeof f === 'string' ? null : f.datos}
                  etiqueta={nombre}
                  style={{ width: 110, height: 82, borderRadius: 8 }}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('Quitar') + ' ' + nombre}
                  onPress={() => quitar(i)}
                  hitSlop={6}
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colores.rojo,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="close" size={18} color={colores.blanco} />
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 8 }]}>{t('Todavía no hay fotos.')}</Text>
      )}
      {lleno ? (
        <Text style={estilos.tarjetaTexto}>{t('Máximo') + ' ' + MAX_FOTOS + ' ' + t('fotos')}</Text>
      ) : (
        <View style={[estilos.fila, { gap: 10, flexWrap: 'wrap' }]}>
          <Pressable
            accessibilityRole="button"
            style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
            onPress={() => anadir(false)}
          >
            <Ionicons name="images-outline" size={18} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>{t('Añadir foto')}</Text>
          </Pressable>
          {puedeUsarCamara() ? (
            <Pressable
              accessibilityRole="button"
              style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
              onPress={() => anadir(true)}
            >
              <Ionicons name="camera-outline" size={18} color={colores.verde} />
              <Text style={estilos.botonSecundarioTexto}>{t('Hacer foto')}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
      {aviso ? (
        <Text accessibilityRole="alert" style={{ color: colores.rojo, marginTop: 8, fontSize: tam(14) }}>
          {aviso}
        </Text>
      ) : null}
    </View>
  );
}
