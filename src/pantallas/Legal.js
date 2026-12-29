import { Text, View } from 'react-native';
import Pagina from '../componentes/Pagina';
import { colores, estilos, tam } from '../estilos';
import { VERSION_LEGAL } from '../legal';
import { textosLegales } from '../textos/legal';
import { idioma, t } from '../idioma';
import { verFecha } from '../util';

export default function Legal({ onCerrar }) {
  return (
    <Pagina titulo={t('Privacidad y aviso legal')} onCerrar={onCerrar}>
      <Text style={[estilos.tarjetaTexto, { marginBottom: 12 }]}>
        {t('Versión del')} {verFecha(VERSION_LEGAL.slice(0, 10))}
      </Text>
      {textosLegales(idioma()).map((s) => (
        <View key={s.titulo} style={estilos.tarjeta}>
          <Text style={[estilos.tarjetaTitulo, { marginBottom: 6 }]} accessibilityRole="header">
            {s.titulo}
          </Text>
          {s.parrafos.map((p, i) => (
            <Text key={i} style={{ fontSize: tam(14), color: colores.texto, lineHeight: tam(20), marginTop: 6 }}>
              {p}
            </Text>
          ))}
        </View>
      ))}
    </Pagina>
  );
}
