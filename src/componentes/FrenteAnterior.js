import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, estilos, tam } from '../estilos';
import { comparar, resumenTemporada } from '../estadisticas';
import { euros } from '../calculos';
import { numero, ordenarPorFecha } from '../util';
import { t } from '../idioma';

const MOSTRAR = ['siembras', 'kilos', 'litros', 'beneficio'];

function formatear(tipo, v) {
  if (tipo === 'euros') return euros(v);
  if (tipo === 'kilos') return numero(v) + ' kg';
  if (tipo === 'litros') return numero(v, 0) + ' L';
  return String(v);
}

function Cambio({ fila }) {
  const color = fila.tono === 'bien' ? colores.verde : fila.tono === 'mal' ? colores.rojo : colores.gris;
  const fondo = fila.tono === 'bien' ? colores.verdeClaro : fila.tono === 'mal' ? colores.rojoClaro : colores.fondo;
  const sube = fila.ahora > fila.antes;
  const igual = fila.ahora === fila.antes || (fila.pct !== null && Math.abs(fila.pct) < 0.5);
  const texto = igual ? '=' : fila.pct === null ? t('nuevo') : (fila.pct > 0 ? '+' : '') + numero(fila.pct, 0) + '%';
  const juicio = fila.tono === 'bien' ? 'mejor' : fila.tono === 'mal' ? 'peor' : 'igual';
  return (
    <View
      accessible
      accessibilityLabel={(igual ? '' : texto + ', ') + t(juicio)}
      style={[
        estilos.fila,
        { gap: 2, backgroundColor: fondo, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, minHeight: 24 },
      ]}
    >
      {fila.tono !== 'igual' ? (
        <Ionicons name={fila.tono === 'bien' ? 'thumbs-up' : 'thumbs-down'} size={12} color={color} />
      ) : null}
      {!igual ? <Ionicons name={sube ? 'arrow-up' : 'arrow-down'} size={12} color={color} /> : null}
      <Text style={{ color, fontSize: tam(12), fontWeight: '700' }}>{texto}</Text>
    </View>
  );
}

export function temporadaAnterior(temporadas, id) {
  const lista = ordenarPorFecha(temporadas, 'inicio');
  const i = lista.findIndex((x) => x.id === id);
  return i >= 0 && i + 1 < lista.length ? lista[i + 1] : null;
}

export default function FrenteAnterior({ datos, config, temporada }) {
  const antes = temporada ? temporadaAnterior(datos.temporadas, temporada.id) : null;
  if (!antes) return null;
  const filas = comparar(resumenTemporada(datos, config, antes), resumenTemporada(datos, config, temporada)).filter(
    (f) => MOSTRAR.includes(f.clave),
  );
  return (
    <View style={estilos.tarjeta}>
      <View style={[estilos.fila, { gap: 8, marginBottom: 4 }]}>
        <Ionicons name="stats-chart" size={18} color={colores.verde} />
        <Text
          style={{ fontSize: tam(16), fontWeight: '600', color: colores.texto, flex: 1 }}
          accessibilityRole="header"
        >
          {t('Frente a')} {antes.nombre}
        </Text>
      </View>
      {filas.map((f) => (
        <View key={f.clave} style={[estilos.fila, { justifyContent: 'space-between', marginTop: 10 }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: tam(12), color: colores.gris }}>{t(f.texto)}</Text>
            <View style={[estilos.fila, { gap: 6, marginTop: 2 }]}>
              <Text style={{ fontSize: tam(14), color: colores.gris }}>{formatear(f.tipo, f.antes)}</Text>
              <Ionicons name="arrow-forward" size={13} color={colores.gris} />
              <Text style={{ fontSize: tam(14), color: colores.texto, fontWeight: '700' }}>
                {formatear(f.tipo, f.ahora)}
              </Text>
            </View>
          </View>
          <Cambio fila={f} />
        </View>
      ))}
    </View>
  );
}
