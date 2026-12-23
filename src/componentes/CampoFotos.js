import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import Foto from './Foto';
import { useDatos } from '../datos';
import { colores, estilos, tam } from '../estilos';
import { t } from '../idioma';
import { elegirFoto, fotosEnUso, MAX_FOTOS, MAX_FOTOS_CUENTA, mensajeFoto, puedeUsarCamara } from '../fotos';

export default function CampoFotos({ valor, onCambio, onOcupado = () => {}, etiqueta, soloVer }) {
  const contexto = useDatos();
  const [grande, setGrande] = useState(null);
  const lista = Array.isArray(valor) ? valor : [];
  const [aviso, setAviso] = useState('');
  const ampliada = lista.includes(grande) ? grande : null;
  const lleno = lista.length >= MAX_FOTOS;
  const nuevas = lista.filter((f) => typeof f !== 'string').length;
  const enUso = contexto && contexto.datos ? fotosEnUso(contexto.datos).length : 0;
  const cuentaLlena = enUso + nuevas >= MAX_FOTOS_CUENTA - 1;

  async function anadir(camara) {
    setAviso('');
    let preparando = false;
    let bien = false;
    try {
      const datos = await elegirFoto({
        camara,
        alElegir: () => {
          preparando = true;
          onOcupado(1);
        },
      });
      if (datos) onCambio((antes) => [...(antes || []), { nueva: true, datos }].slice(0, MAX_FOTOS));
      bien = true;
    } catch (e) {
      setAviso(t(mensajeFoto(e, camara)));
    } finally {
      if (preparando) onOcupado(-1, bien);
    }
  }

  function quitar(i) {
    const quitada = lista[i];
    onCambio((antes) => (antes || []).filter((f) => f !== quitada));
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
                  accessibilityLabel={t('Ver en grande') + ': ' + nombre}
                  aria-expanded={f === ampliada}
                  onPress={() => setGrande(f === ampliada ? null : f)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0,
                    borderRadius: 8,
                    borderWidth: f === ampliada ? 3 : 0,
                    borderColor: colores.verde,
                  }}
                />
                {soloVer ? null : (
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
                )}
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 8 }]}>{t('Todavía no hay fotos.')}</Text>
      )}
      {ampliada ? (
        <Foto
          id={typeof ampliada === 'string' ? ampliada : null}
          datos={typeof ampliada === 'string' ? null : ampliada.datos}
          etiqueta={etiqueta + '. ' + t('Foto en grande')}
          ajuste="contain"
          style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 14, marginBottom: 10 }}
        />
      ) : null}
      {soloVer ? null : cuentaLlena && !lleno ? (
        <Text style={estilos.tarjetaTexto}>
          {t('Has llegado al máximo de fotos de tu cuenta. Quita alguna para añadir más.')}
        </Text>
      ) : lleno ? (
        <Text style={estilos.tarjetaTexto}>{t('Máximo') + ' ' + MAX_FOTOS + ' ' + t('fotos')}</Text>
      ) : (
        <View style={[estilos.fila, { gap: 10, flexWrap: 'wrap' }]}>
          <Pressable
            accessibilityRole="button"
            style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
            onPress={() => void anadir(false)}
          >
            <Ionicons name="images-outline" size={18} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>{t('Añadir foto')}</Text>
          </Pressable>
          {puedeUsarCamara() ? (
            <Pressable
              accessibilityRole="button"
              style={[estilos.botonSecundario, estilos.fila, { gap: 8, flexGrow: 1 }]}
              onPress={() => void anadir(true)}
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
