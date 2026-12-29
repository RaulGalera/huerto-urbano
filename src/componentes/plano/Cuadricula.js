import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '../Icono';
import IconoCultivo from '../IconoCultivo';
import Planta from '../Planta';
import Tierra, { BANCAL } from '../Tierra';
import { tam, porTema } from '../../estilos';
import { t } from '../../idioma';
import { unirNombres } from '../../nombresPlano';
import { conflictos, moverIndice, posicion, relacionesDe } from '../../plano';
import { mayuscula } from '../../util';
import { marcado } from '../../web';

const MARCO = 8;

export default function Cuadricula({ plano, parcela, actual, nombre, onElegir, onVaciar }) {
  const est = crearEstilos();
  const refs = useRef([]);
  const { width } = useWindowDimensions();
  const ancho = Math.min(width - 32, 680) - 2 * MARCO;
  const lado = Math.min(120, Math.floor(ancho / plano.columnas) - 4);
  const conNombre = lado >= 64;
  const enConflicto = new Set(conflictos(plano).flatMap((m) => [m.a, m.b]));

  function describir(i) {
    const { fila, columna } = posicion(plano, i);
    const c = plano.celdas[i];
    const r = relacionesDe(plano, i);
    const partes = [t('Fila') + ' ' + fila + ', ' + t('columna') + ' ' + columna, c ? nombre(c) : t('vacía')];
    if (r.enemigas.length) partes.push(t('Se lleva mal con') + ' ' + unirNombres(r.enemigas.map(nombre)));
    if (r.amigas.length) partes.push(t('Se lleva bien con') + ' ' + unirNombres(r.amigas.map(nombre)));
    return partes.join('. ');
  }

  function tecla(e, i) {
    const k = e.nativeEvent ? e.nativeEvent.key : e.key;
    const destino = moverIndice(plano, i, k);
    if (destino === i) {
      if ((k === 'Delete' || k === 'Backspace') && plano.celdas[i]) {
        e.preventDefault && e.preventDefault();
        onVaciar();
      }
      return;
    }
    e.preventDefault && e.preventDefault();
    onElegir(destino);
    const r = refs.current[destino];
    if (r && r.focus) r.focus();
  }

  return (
    <View accessibilityLabel={t('Plano de') + ' ' + parcela.nombre} style={est.cuadricula}>
      {Array.from({ length: plano.filas }, (_, f) => (
        <View key={f} style={est.fila}>
          {Array.from({ length: plano.columnas }, (_, c) => {
            const i = f * plano.columnas + c;
            const cultivo = plano.celdas[i];
            const mal = enConflicto.has(i);
            const elegida = i === actual;
            return (
              <Pressable
                key={c}
                ref={(r) => (refs.current[i] = r)}
                accessibilityRole="button"
                accessibilityLabel={describir(i)}
                accessibilityState={{ selected: elegida }}
                {...marcado(elegida)}
                tabIndex={elegida ? 0 : -1}
                onPress={() => onElegir(i)}
                onKeyDown={(e) => tecla(e, i)}
                style={{
                  width: lado,
                  height: lado,
                  margin: 2,
                  borderRadius: 8,
                  borderWidth: elegida ? 3 : mal ? 2 : 1,
                  borderStyle: mal && !elegida ? 'dashed' : 'solid',
                  borderColor: elegida ? BANCAL.elegida : mal ? BANCAL.bordeMal : BANCAL.borde,
                  backgroundColor: mal ? BANCAL.mal : BANCAL.casilla,
                  overflow: 'hidden',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 2,
                }}
              >
                {mal || lado < 30 ? null : <Tierra lado={lado} semilla={i} />}
                {cultivo ? (
                  <>
                    {lado >= 44 ? (
                      <Planta cultivo={cultivo} tamano={Math.round(lado * (conNombre ? 0.68 : 0.84))} />
                    ) : (
                      <IconoCultivo cultivo={cultivo} tamano={Math.max(16, lado * 0.8)} fondo={false} />
                    )}
                    {conNombre ? (
                      <Text numberOfLines={1} style={est.textoCelda}>
                        {mayuscula(nombre(cultivo))}
                      </Text>
                    ) : null}
                  </>
                ) : (
                  <Ionicons name="add" size={Math.min(24, lado * 0.4)} color={BANCAL.texto} />
                )}
                {mal ? (
                  <View style={est.marcaCelda}>
                    <Ionicons name="warning" size={14} color={BANCAL.bordeMal} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    cuadricula: {
      alignSelf: 'center',
      marginBottom: 14,
      backgroundColor: BANCAL.tierra,
      borderWidth: MARCO - 2,
      borderColor: BANCAL.madera,
      borderRadius: 16,
      padding: 2,
    },
    fila: { flexDirection: 'row' },
    textoCelda: {
      fontSize: tam(11),
      fontWeight: '700',
      color: BANCAL.texto,
      marginTop: 1,
    },
    marcaCelda: { position: 'absolute', top: 2, right: 2 },
  }),
);
