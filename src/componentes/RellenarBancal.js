import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estiloChip, estilos, tam } from '../estilos';
import { marcado } from '../web';
import { hoy } from '../datos';
import { nombreMes } from '../cultivos';
import { t } from '../idioma';
import { elegirCompatibles, proponer, rellenar } from '../rellenar';

const MOTIVOS = {
  toca: 'toca por rotación',
  tienes: 'tienes semillas',
};

function notas(motivos, desde) {
  const partes = [
    desde ? t('desde') + ' ' + t(nombreMes(desde)) : '',
    MOTIVOS[motivos[0]] ? t(MOTIVOS[motivos[0]]) : '',
  ].filter(Boolean);
  return partes.length ? ' (' + partes.join(', ') + ')' : '';
}

export default function RellenarBancal({ datos, parcela, temporada, plano, nombre, onPoner }) {
  const [elegidos, setElegidos] = useState(null);
  const [anterior, setAnterior] = useState(null);
  const libres = plano.celdas.filter((c) => !c).length;
  const lugar = { parcelaId: parcela.id, temporadaId: temporada ? temporada.id : undefined };
  const propuesta = elegidos ? proponer(datos, lugar, hoy()) : [];
  const sePuedeDeshacer = anterior && JSON.stringify(anterior.puesto) === JSON.stringify(plano);
  const texto = { fontSize: tam(14), color: colores.texto, lineHeight: tam(20) };

  function abrir() {
    setAnterior(null);
    setElegidos(elegirCompatibles(proponer(datos, lugar, hoy()), plano));
  }

  function cambiar(clave) {
    setElegidos(elegidos.includes(clave) ? elegidos.filter((k) => k !== clave) : [...elegidos, clave]);
  }

  function poner() {
    const puesto = rellenar(plano, elegidos);
    setAnterior({ antes: plano, puesto, vacias: puesto.celdas.filter((c) => !c).length });
    setElegidos(null);
    onPoner(puesto);
  }

  if (!elegidos)
    return (
      <View accessibilityLiveRegion="polite" aria-live="polite" style={{ marginBottom: 14 }}>
        {sePuedeDeshacer ? (
          <View style={[estilos.tarjeta, { marginBottom: 0 }]}>
            <Text style={texto}>
              {t(
                anterior.vacias
                  ? 'Plano relleno. Alguna casilla se queda vacía para no juntar plantas que se llevan mal.'
                  : 'Plano relleno. Puedes cambiar cualquier casilla.',
              )}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => onPoner(anterior.antes)}
              style={[estilos.botonSecundario, { marginTop: 10, minHeight: 44 }]}
            >
              <Text style={estilos.botonSecundarioTexto}>{t('Deshacer')}</Text>
            </Pressable>
          </View>
        ) : libres ? (
          <Pressable
            accessibilityRole="button"
            onPress={abrir}
            style={[estilos.botonSecundario, estilos.fila, { gap: 8, minHeight: 48, justifyContent: 'center' }]}
          >
            <Ionicons name="color-wand-outline" size={20} color={colores.verde} />
            <Text style={estilos.botonSecundarioTexto}>{t('Rellenar las casillas vacías')}</Text>
          </Pressable>
        ) : null}
      </View>
    );

  return (
    <View style={estilos.tarjeta}>
      <Text style={[estilos.tarjetaTitulo, { fontSize: tam(16) }]} accessibilityRole="header" aria-level={2}>
        {t('Rellenar las casillas vacías')}
      </Text>
      <Text style={[texto, { marginTop: 6, marginBottom: 10 }]}>
        {t(
          propuesta.length === 0
            ? 'Ahora no hay cultivos que vayan bien en esta parcela.'
            : 'Estos van bien en tu clima y en esta parcela. Quita o añade los que quieras:',
        )}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {propuesta.map(({ clave, motivos, desde }) => {
          const puesto = elegidos.includes(clave);
          const e = estiloChip(puesto);
          return (
            <Pressable
              key={clave}
              accessibilityRole="button"
              accessibilityState={{ selected: puesto }}
              {...marcado(puesto)}
              onPress={() => cambiar(clave)}
              style={[e.caja, { minHeight: 44, maxWidth: '100%', justifyContent: 'center' }]}
            >
              <Text style={e.texto}>
                {nombre(clave).charAt(0).toUpperCase() + nombre(clave).slice(1)}
                {notas(motivos, desde)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[estilos.fila, { gap: 10, marginTop: 14 }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setElegidos(null)}
          style={[estilos.botonSecundario, { flex: 1, minHeight: 48 }]}
        >
          <Text style={estilos.botonSecundarioTexto}>{t('Cancelar')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !elegidos.length }}
          disabled={!elegidos.length}
          onPress={poner}
          style={[estilos.boton, { flex: 1, minHeight: 48, opacity: elegidos.length ? 1 : 0.5 }]}
        >
          <Text style={estilos.botonTexto}>{t('Ponerlos')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
