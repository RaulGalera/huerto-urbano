import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import Casilla from '../componentes/Casilla';
import Pagina from '../componentes/Pagina';
import { hoy, useDatos } from '../datos';
import { direccionWeb, enlaceParcela } from '../enlaces';
import { colores, estilos, tam, porTema } from '../estilos';
import { htmlEtiquetas } from '../etiquetas';
import { t } from '../idioma';
import { usePorPartes } from '../porPartes';
import { descargarPdf, nombrePdf } from '../pdf';
import { trazoQr } from '../qr';

function Qr({ texto, tamano }) {
  const { lado, trazo } = trazoQr(texto);
  return (
    <Svg width={tamano} height={tamano} viewBox={'0 0 ' + lado + ' ' + lado} aria-hidden>
      <Rect width={lado} height={lado} fill="#ffffff" />
      <Path d={trazo} fill="#000000" />
    </Svg>
  );
}

export default function Etiquetas({ onCerrar, onIr }) {
  const est = crearEstilos();
  const { datos, huerto } = useDatos();
  const vacio = datos.parcelas.length === 0;
  const base = direccionWeb();
  const dibujadas = usePorPartes(datos.parcelas, 4);
  const [quitadas, setQuitadas] = useState([]);
  const elegidas = datos.parcelas.filter((p) => !quitadas.includes(p.id));

  async function imprimir() {
    try {
      await descargarPdf(htmlEtiquetas(elegidas, base), nombrePdf(t('Etiquetas de las parcelas'), hoy()));
    } catch (e) {
      Alert.alert(t('No se pudo crear el PDF'), String((e && e.message) || e));
    }
  }

  const pie = elegidas.length ? (
    <Pressable accessibilityRole="button" onPress={imprimir} style={estilos.boton}>
      <Text style={estilos.botonTexto}>
        {t('Imprimir')} {elegidas.length} {t(elegidas.length === 1 ? 'etiqueta' : 'etiquetas')}
      </Text>
    </Pressable>
  ) : null;

  if (vacio)
    return (
      <Pagina titulo={t('Etiquetas de las parcelas')} onCerrar={onCerrar}>
        <Text style={est.texto}>
          {t('Un código QR para cada bancal: lo escaneas y ves qué hay plantado.')}{' '}
          {t(huerto ? 'Este huerto todavía no tiene parcelas.' : 'Primero crea una parcela.')}
        </Text>
        {huerto ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={() => onIr('parcelas', true)}
            style={[estilos.boton, est.crear]}
          >
            <Text style={estilos.botonTexto}>{t('Crear mi parcela')}</Text>
          </Pressable>
        )}
      </Pagina>
    );

  return (
    <Pagina titulo={t('Etiquetas de las parcelas')} onCerrar={onCerrar} pie={pie}>
      <Text style={est.texto}>
        {t(
          'Imprímelas, recórtalas y ponlas en cada parcela, mejor plastificadas. Al escanear el código con la cámara del móvil se abre la parcela: qué hay plantado y un botón para apuntar el riego.',
        )}
      </Text>
      <Text style={est.suave}>{t('Para verla hay que entrar con una cuenta de este huerto.')}</Text>
      {dibujadas.map((p) => (
        <View key={p.id} style={[estilos.tarjeta, estilos.fila, est.fila]}>
          <Qr texto={enlaceParcela(p.id, base)} tamano={92} />
          <View style={est.lleno}>
            <Casilla
              marcada={!quitadas.includes(p.id)}
              onCambiar={(si) => setQuitadas(si ? quitadas.filter((x) => x !== p.id) : [...quitadas, p.id])}
              texto={p.nombre}
            />
          </View>
        </View>
      ))}
    </Pagina>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    crear: { marginTop: 16 },
    texto: { fontSize: tam(15), color: colores.texto, lineHeight: tam(22) },
    suave: { fontSize: tam(13), color: colores.gris, lineHeight: tam(19), marginTop: 8, marginBottom: 14 },
    fila: { gap: 14 },
  }),
);
