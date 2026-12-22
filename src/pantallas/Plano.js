import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { marcado } from '../web';
import { colores, estiloChip, estilos, tam } from '../estilos';
import { hoy, useDatos } from '../datos';
import { cultivos } from '../cultivos';
import { claveCultivoCatalogo, siguienteRotacion, textoRotacion } from '../consejos';
import { temporadaActual } from '../util';
import { fichasGuia } from '../guia';
import { nombreCultivo } from '../precios';
import { idioma, t } from '../idioma';
import IconoCultivo from '../componentes/IconoCultivo';
import Planta from '../componentes/Planta';
import Tierra, { BANCAL } from '../componentes/Tierra';
import {
  cambiarTamano,
  conflictos,
  LADO_MAX,
  LADO_MIN,
  leerPlano,
  moverIndice,
  parejas,
  ponerCultivo,
  posicion,
  relacionesDe,
  sugerencias,
} from '../plano';

const MARCO = 8;

function crearNombres() {
  const lengua = idioma();
  const mapa = {};
  fichasGuia('todos', 1, lengua).forEach((f) => (mapa[f.clave] = f.nombre));
  return (c) => {
    if (!c) return '';
    const k = claveCultivoCatalogo(c);
    if (!k) return c;
    return lengua === 'en' && mapa[k] ? mapa[k] : nombreCultivo(k);
  };
}

function lista(nombres) {
  if (nombres.length <= 1) return nombres.join('');
  return nombres.slice(0, -1).join(', ') + ' ' + t('y') + ' ' + nombres[nombres.length - 1];
}

function mayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function avisar(texto) {
  if (texto && AccessibilityInfo.announceForAccessibility) AccessibilityInfo.announceForAccessibility(texto);
}

function Contador({ texto, valor, onCambiar, menos, mas }) {
  const est = crearEstilos();
  return (
    <View style={[estilos.fila, { gap: 10, marginRight: 18, marginBottom: 8 }]}>
      <Text style={est.nombreFila}>
        {texto}: {valor}
      </Text>
      {[
        { signo: 'remove', etiqueta: menos, nuevo: valor - 1, activo: valor > LADO_MIN },
        { signo: 'add', etiqueta: mas, nuevo: valor + 1, activo: valor < LADO_MAX },
      ].map((b) => (
        <Pressable
          key={b.signo}
          accessibilityRole="button"
          accessibilityLabel={b.etiqueta}
          accessibilityState={{ disabled: !b.activo }}
          disabled={!b.activo}
          onPress={() => onCambiar(b.nuevo)}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: colores.bordeCampo,
            backgroundColor: colores.superficie,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: b.activo ? 1 : 0.4,
          }}
        >
          <Ionicons name={b.signo} size={22} color={colores.verde} />
        </Pressable>
      ))}
    </View>
  );
}

function Opciones({ titulo, claves, nombre, marca, onElegir }) {
  const est = crearEstilos();
  if (!claves.length) return null;
  return (
    <>
      <Text style={est.subtitulo}>{titulo}</Text>
      <View style={est.chips}>
        {claves.map((k) => {
          const e = estiloChip(false);
          const borde = marca === 'mal' ? colores.rojo : marca === 'bien' ? colores.verde : e.caja.borderColor;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={
                nombre(k) +
                (marca === 'bien' ? '. ' + t('Buena compañía') : marca === 'mal' ? '. ' + t('Se lleva mal aquí') : '')
              }
              onPress={() => onElegir(k)}
              style={[e.caja, estilos.fila, { gap: 6, minHeight: 44, borderColor: borde }]}
            >
              {marca === 'mal' ? <Ionicons name="warning" size={14} color={colores.rojo} /> : null}
              {marca === 'bien' ? <Ionicons name="heart" size={14} color={colores.verde} /> : null}
              <Text style={[e.texto, { textTransform: 'capitalize' }]}>{nombre(k)}</Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

export default function Plano({ onCerrar, parcelaId }) {
  const est = crearEstilos();
  const { datos, guardar, puedeCambiar } = useDatos();
  const editable = !puedeCambiar || puedeCambiar('parcelas');
  const nombre = crearNombres();
  const parcelas = [...datos.parcelas].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const [idParcela, setIdParcela] = useState(parcelaId || (parcelas[0] && parcelas[0].id));
  const [celda, setCelda] = useState(0);
  const refs = useRef([]);
  const { width } = useWindowDimensions();
  const parcela = parcelas.find((p) => p.id === idParcela) || parcelas[0];
  const plano = leerPlano(parcela);
  const actual = Math.min(celda, plano.celdas.length - 1);
  const temporada = temporadaActual(datos.temporadas, hoy());
  const rotacion =
    parcela && temporada ? siguienteRotacion(datos, parcela.id, temporada.id, Number(hoy().slice(5, 7))) : null;

  function guardarPlano(nuevo) {
    if (!editable) return;
    guardar('parcelas', { ...parcela, plano: nuevo });
  }

  function elegirParcela(id) {
    setIdParcela(id);
    setCelda(0);
  }

  function describir(i) {
    const { fila, columna } = posicion(plano, i);
    const c = plano.celdas[i];
    const r = relacionesDe(plano, i);
    const partes = [t('Fila') + ' ' + fila + ', ' + t('columna') + ' ' + columna, c ? nombre(c) : t('vacía')];
    if (r.enemigas.length) partes.push(t('Se lleva mal con') + ' ' + lista(r.enemigas.map(nombre)));
    if (r.amigas.length) partes.push(t('Se lleva bien con') + ' ' + lista(r.amigas.map(nombre)));
    return partes.join('. ');
  }

  function poner(k) {
    const nuevo = ponerCultivo(plano, actual, k);
    guardarPlano(nuevo);
    const r = relacionesDe(nuevo, actual);
    if (k && r.enemigas.length)
      avisar(mayuscula(nombre(k)) + ' ' + t('se lleva mal con') + ' ' + lista(r.enemigas.map(nombre)) + '.');
    else avisar(k ? mayuscula(nombre(k)) + ' ' + t('puesto') : t('Casilla vaciada'));
  }

  function tecla(e, i) {
    const k = e.nativeEvent ? e.nativeEvent.key : e.key;
    const destino = moverIndice(plano, i, k);
    if (destino === i) {
      if ((k === 'Delete' || k === 'Backspace') && plano.celdas[i]) {
        e.preventDefault && e.preventDefault();
        poner('');
      }
      return;
    }
    e.preventDefault && e.preventDefault();
    setCelda(destino);
    const r = refs.current[destino];
    if (r && r.focus) r.focus();
  }

  const malas = conflictos(plano);
  const enConflicto = new Set(malas.flatMap((m) => [m.a, m.b]));
  const parejasMalas = parejas(plano, 'enemiga');
  const parejasBuenas = parejas(plano, 'amiga');
  const ocupadas = plano.celdas.filter(Boolean).length;
  const sug = sugerencias(plano, actual);
  const resto = Object.keys(cultivos)
    .filter((k) => !sug.buenas.includes(k) && !sug.malas.includes(k))
    .sort((a, b) => nombre(a).localeCompare(nombre(b)));
  const ancho = Math.min(width - 32, 680) - 2 * MARCO;
  const lado = Math.min(120, Math.floor(ancho / plano.columnas) - 4);
  const conNombre = lado >= 64;
  const pos = posicion(plano, actual);

  return (
    <Modal aria-label={t('Plano del huerto')} visible animationType="none" onRequestClose={onCerrar}>
      <ScrollView
        style={est.pantalla}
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
          style={[estilos.fila, { marginBottom: 8, alignSelf: 'flex-start', minHeight: 44 }]}
        >
          <Ionicons name="chevron-back" size={18} color={colores.verde} />
          <Text style={est.volverTexto}>{t('Volver')}</Text>
        </Pressable>
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Plano del huerto')}
        </Text>
        {!parcela ? (
          <Text style={estilos.vacio}>{t('Primero crea una parcela para dibujar su plano.')}</Text>
        ) : (
          <>
            <Text style={est.explicacion}>
              {t(
                'Elige una casilla y luego el cultivo que va ahí. Te avisamos si pones juntas plantas que se llevan mal.',
              )}
            </Text>
            {!editable ? (
              <Text style={est.explicacion}>{t('Solo quien comparte el huerto puede cambiar esto.')}</Text>
            ) : null}
            {parcelas.length > 1 ? (
              <View style={est.chipsSeparados}>
                {parcelas.map((p) => {
                  const e = estiloChip(p.id === parcela.id);
                  return (
                    <Pressable
                      key={p.id}
                      accessibilityRole="button"
                      {...marcado(p.id === parcela.id)}
                      accessibilityState={{ selected: p.id === parcela.id }}
                      onPress={() => elegirParcela(p.id)}
                      style={[e.caja, { minHeight: 44 }]}
                    >
                      <Text style={e.texto}>{p.nombre}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
            {rotacion ? (
              <View style={est.rotacion}>
                <Ionicons name="sync" size={16} color={colores.verde} />
                <Text style={est.rotacionTexto}>{textoRotacion(rotacion)}</Text>
              </View>
            ) : null}
            <View style={est.filaLeyenda}>
              <Contador
                texto={t('Filas')}
                valor={plano.filas}
                menos={t('Quitar una fila')}
                mas={t('Añadir una fila')}
                onCambiar={(n) => guardarPlano(cambiarTamano(plano, n, plano.columnas))}
              />
              <Contador
                texto={t('Columnas')}
                valor={plano.columnas}
                menos={t('Quitar una columna')}
                mas={t('Añadir una columna')}
                onCambiar={(n) => guardarPlano(cambiarTamano(plano, plano.filas, n))}
              />
            </View>
            {Platform.OS === 'web' ? (
              <Text style={est.pista}>
                {t('Con el teclado: flechas para moverte, Intro para elegir y Supr para vaciar.')}
              </Text>
            ) : null}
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
                        onPress={() => setCelda(i)}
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
                                {nombre(cultivo)}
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

            <View accessibilityLiveRegion="polite" aria-live="polite">
              {parejasMalas.map((p) => (
                <View
                  key={p.cultivos.join()}
                  style={[estilos.tarjeta, estilos.fila, { gap: 10, backgroundColor: colores.rojoClaro }]}
                >
                  <Ionicons name="warning" size={22} color={colores.rojo} />
                  <Text style={est.textoAviso}>
                    {mayuscula(lista(p.cultivos.map(nombre))) +
                      ' ' +
                      t('están juntos y se llevan mal. Sepáralos al menos una casilla.')}
                  </Text>
                </View>
              ))}
              {parejasBuenas.length ? (
                <View style={[estilos.tarjeta, estilos.fila, { gap: 10, backgroundColor: colores.verdeClaro }]}>
                  <Ionicons name="heart" size={22} color={colores.verde} />
                  <Text style={est.textoAviso}>
                    {t('Buenas parejas en tu plano:') +
                      ' ' +
                      parejasBuenas.map((p) => lista(p.cultivos.map(nombre))).join('; ') +
                      '.'}
                  </Text>
                </View>
              ) : null}
              {ocupadas > 1 && !parejasMalas.length ? (
                <Text style={est.textoBien}>{t('Todo bien: no hay plantas juntas que se lleven mal.')}</Text>
              ) : null}
            </View>

            <View style={estilos.tarjeta}>
              <Text style={[estilos.tarjetaTitulo, { fontSize: tam(16) }]} accessibilityRole="header">
                {t('Fila') + ' ' + pos.fila + ', ' + t('columna') + ' ' + pos.columna}
                {plano.celdas[actual] ? ': ' + nombre(plano.celdas[actual]) : ''}
              </Text>
              {plano.celdas[actual] ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => poner('')}
                  style={[estilos.fila, { gap: 6, marginTop: 8, minHeight: 44, alignSelf: 'flex-start' }]}
                >
                  <Ionicons name="trash-outline" size={18} color={colores.rojo} />
                  <Text style={est.textoMal}>{t('Vaciar casilla')}</Text>
                </Pressable>
              ) : null}
              <Opciones
                titulo={t('Buenas para esta casilla')}
                claves={sug.buenas}
                nombre={nombre}
                marca="bien"
                onElegir={poner}
              />
              <Opciones
                titulo={sug.buenas.length || sug.malas.length ? t('Otros cultivos') : t('Elige un cultivo')}
                claves={resto}
                nombre={nombre}
                onElegir={poner}
              />
              <Opciones
                titulo={t('Mejor no ponerlos aquí')}
                claves={sug.malas}
                nombre={nombre}
                marca="mal"
                onElegir={poner}
              />
            </View>
          </>
        )}
      </ScrollView>
    </Modal>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    nombreFila: { fontSize: tam(15), color: colores.texto, minWidth: tam(120) },
    subtitulo: { fontSize: tam(14), fontWeight: '700', color: colores.texto, marginTop: 10, marginBottom: 6 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    volverTexto: { color: colores.verde, fontSize: tam(14) },
    rotacion: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginBottom: 12 },
    rotacionTexto: { flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    explicacion: { fontSize: tam(14), color: colores.gris, lineHeight: tam(20), marginBottom: 12 },
    chipsSeparados: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
    filaLeyenda: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
    pista: { fontSize: tam(12), color: colores.gris, marginBottom: 8 },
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
      textTransform: 'capitalize',
    },
    marcaCelda: { position: 'absolute', top: 2, right: 2 },
    textoAviso: { flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    textoBien: { fontSize: tam(14), color: colores.verde, marginBottom: 10 },
    textoMal: { color: colores.rojo, fontSize: tam(14), fontWeight: '600' },
  });
}
