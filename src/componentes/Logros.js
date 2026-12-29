import { StyleSheet, Text, View } from 'react-native';
import { hoy } from '../datos';
import { colores, estilos, tam, porTema } from '../estilos';
import { t } from '../idioma';
import { calcularLogros } from '../logros';
import { ICONOS } from '../modo';
import { numero, verFecha } from '../util';
import BarraCrecer from './BarraCrecer';
import { Ionicons } from './Icono';

const ICONO = {
  siembras: ICONOS.siembras,
  cosechas: ICONOS.cosechas,
  kilos: 'scale',
  cultivos: 'nutrition',
  estaciones: 'sunny',
  temporadas: ICONOS.temporadas,
  racha: 'flame',
  problemas: 'shield-checkmark',
  fotos: 'camera',
};

function Logro({ l }) {
  const est = crearEstilos();
  const color = l.hecho ? colores.verde : colores.gris;
  const estado = l.hecho
    ? t('Conseguido el') + ' ' + verFecha(l.fecha)
    : numero(l.valor, l.de === 'kilos' ? 1 : 0) + ' ' + t('de') + ' ' + l.meta;
  return (
    <View accessible accessibilityLabel={[t(l.nombre), t(l.que), estado].join(', ')} style={est.logro}>
      <View style={[est.icono, { backgroundColor: l.hecho ? colores.verdeClaro : colores.fondo }]}>
        <Ionicons name={l.hecho ? ICONO[l.de] : ICONO[l.de] + '-outline'} size={22} color={color} />
      </View>
      <View style={est.lleno}>
        <Text style={est.nombre}>{t(l.nombre)}</Text>
        <Text style={est.que}>{t(l.que)}</Text>
        {l.hecho || !l.valor ? null : <BarraCrecer avance={l.valor / l.meta} />}
        <Text style={[est.estado, { color }]}>{estado}</Text>
      </View>
    </View>
  );
}

export default function Logros({ datos }) {
  const est = crearEstilos();
  const lista = calcularLogros(datos, hoy());
  const hechos = lista.filter((l) => l.hecho);
  const faltan = lista.filter((l) => !l.hecho);
  return (
    <>
      <Text style={est.cuenta}>
        {hechos.length} {t('de')} {lista.length} {t('logros conseguidos')}
      </Text>
      {[hechos, faltan]
        .filter((x) => x.length)
        .map((grupo) => (
          <View key={grupo[0].hecho ? 'hechos' : 'faltan'} style={[estilos.tarjeta, est.tarjeta]}>
            <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
              {t(grupo[0].hecho ? 'Conseguidos' : 'Por conseguir')}
            </Text>
            {grupo.map((l) => (
              <Logro key={l.id} l={l} />
            ))}
          </View>
        ))}
    </>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    cuenta: { fontSize: tam(18), fontWeight: '700', color: colores.texto, marginBottom: 12 },
    tarjeta: { paddingBottom: 18 },
    logro: { flexDirection: 'row', gap: 12, marginTop: 14, alignItems: 'flex-start' },
    icono: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
    lleno: { flex: 1 },
    nombre: { fontSize: tam(15), fontWeight: '600', color: colores.texto },
    que: { fontSize: tam(13), color: colores.gris, marginTop: 2 },
    estado: { fontSize: tam(13), fontWeight: '600', marginTop: 4 },
  }),
);
