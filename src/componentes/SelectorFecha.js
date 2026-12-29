import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam, porTema } from '../estilos';
import { diasDelMes, fechaLocal, leerFecha, verFecha } from '../util';
import { idioma, t } from '../idioma';
import { marcado } from '../web';

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const SEMANA = { es: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] };

function hoyIso() {
  return fechaLocal();
}

function aIso(anio, mes, dia) {
  return anio + '-' + String(mes + 1).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
}

function Calendario({ inicial, desde, onElegir, onCerrar }) {
  const est = crearEstilos();
  const base = inicial || desde || hoyIso();
  const [anio, setAnio] = useState(Number(base.slice(0, 4)));
  const [mes, setMes] = useState(Number(base.slice(5, 7)) - 1);
  const hoy = hoyIso();

  function mover(n) {
    const m = mes + n;
    setAnio(anio + Math.floor(m / 12));
    setMes(((m % 12) + 12) % 12);
  }

  const celdas = diasDelMes(anio, mes);
  const filas = [];
  for (let i = 0; i < celdas.length; i += 7) filas.push(celdas.slice(i, i + 7));

  return (
    <Modal aria-label={t('Elegir fecha')} visible transparent animationType="fade" onRequestClose={onCerrar}>
      <View style={est.fondo}>
        <Pressable accessible={false} focusable={false} aria-hidden style={est.cubrir} onPress={onCerrar} />
        <View style={est.caja}>
          <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 12 }]}>
            <Pressable
              onPress={() => mover(-1)}
              hitSlop={10}
              style={est.flecha}
              accessibilityRole="button"
              accessibilityLabel={t('Mes anterior')}
            >
              <Ionicons name="chevron-back" size={22} color={colores.verde} />
            </Pressable>
            <Text accessibilityLiveRegion="polite" style={est.mes}>
              {t(MESES[mes])} {anio}
            </Text>
            <Pressable
              onPress={() => mover(1)}
              hitSlop={10}
              style={est.flecha}
              accessibilityRole="button"
              accessibilityLabel={t('Mes siguiente')}
            >
              <Ionicons name="chevron-forward" size={22} color={colores.verde} />
            </Pressable>
          </View>
          <View style={est.fila}>
            {SEMANA[idioma()].map((d, i) => (
              <Text key={i} style={est.diaSemana}>
                {d}
              </Text>
            ))}
          </View>
          {filas.map((fila, i) => (
            <View key={i} style={est.fila}>
              {fila.map((d, j) => {
                if (!d) return <View key={j} style={est.hueco} />;
                const iso = aIso(anio, mes, d);
                const elegido = iso === inicial;
                const esHoy = iso === hoy;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={verFecha(iso)}
                    {...marcado(elegido)}
                    key={j}
                    onPress={() => onElegir(iso)}
                    style={est.celda}
                  >
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 17,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: elegido ? colores.verde : 'transparent',
                        borderWidth: esHoy && !elegido ? 1 : 0,
                        borderColor: colores.verde,
                      }}
                    >
                      <Text
                        style={{
                          color: elegido ? colores.blanco : colores.texto,
                          fontWeight: elegido || esHoy ? '700' : '400',
                        }}
                      >
                        {d}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View style={[estilos.fila, { justifyContent: 'space-between', marginTop: 12 }]}>
            <Pressable accessibilityRole="button" onPress={() => onElegir(hoy)} style={est.boton}>
              <Text style={est.botonHoy}>{t('Hoy')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onCerrar} style={est.boton}>
              <Text style={est.botonCerrar}>{t('Cerrar')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function SelectorFecha({ valor, onCambio, desde, etiqueta }) {
  const [abierto, setAbierto] = useState(false);
  const iso = leerFecha(valor || '');
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={etiqueta ? etiqueta + ': ' + (valor || t('Elegir fecha')) : undefined}
        style={[estilos.input, estilos.fila, { justifyContent: 'space-between' }]}
        onPress={() => setAbierto(true)}
      >
        <Text style={{ fontSize: tam(15), color: valor ? colores.texto : colores.gris }}>
          {valor || t('Elegir fecha')}
        </Text>
        <Ionicons name="calendar-outline" size={20} color={colores.verde} />
      </Pressable>
      {abierto ? (
        <Calendario
          inicial={iso}
          desde={desde ? leerFecha(desde) : null}
          onCerrar={() => setAbierto(false)}
          onElegir={(f) => {
            onCambio(verFecha(f));
            setAbierto(false);
          }}
        />
      ) : null}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    fondo: { flex: 1, backgroundColor: colores.sombra, justifyContent: 'center', padding: 20 },
    cubrir: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    caja: {
      backgroundColor: colores.superficie,
      borderRadius: 14,
      padding: 16,
      width: '100%',
      maxWidth: 380,
      alignSelf: 'center',
    },
    flecha: { padding: 4 },
    mes: { fontSize: tam(16), fontWeight: '700', color: colores.texto },
    fila: { flexDirection: 'row' },
    diaSemana: { flex: 1, textAlign: 'center', fontSize: tam(12), color: colores.gris, marginBottom: 6 },
    hueco: { flex: 1, height: 40 },
    celda: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
    boton: { padding: 8 },
    botonHoy: { color: colores.verde, fontWeight: '600' },
    botonCerrar: { color: colores.gris, fontWeight: '600' },
  }),
);
