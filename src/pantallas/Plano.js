import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { conTeclado, marcado } from '../web';
import Pagina from '../componentes/Pagina';
import { colores, esSencillo, estiloChip, estilos, tam, porTema } from '../estilos';
import { hoy, useDatos } from '../datos';
import { siguienteRotacion, textoRotacion } from '../consejos';
import { mayuscula, temporadaActual } from '../util';
import { t } from '../idioma';
import Dibujo from '../componentes/Dibujo';
import RellenarBancal from '../componentes/RellenarBancal';
import Contador from '../componentes/plano/Contador';
import Cuadricula from '../componentes/plano/Cuadricula';
import PasarASiembras from '../componentes/plano/PasarASiembras';
import SelectorCultivo from '../componentes/plano/SelectorCultivo';
import { crearNombres, unirNombres } from '../nombresPlano';
import { cambiarTamano, leerPlano, parejas, ponerCultivo, relacionesDe } from '../plano';

function avisar(texto) {
  if (texto && AccessibilityInfo.announceForAccessibility) AccessibilityInfo.announceForAccessibility(texto);
}

export default function Plano({ onCerrar, parcelaId, onCrearParcela, onIr }) {
  const est = crearEstilos();
  const { datos, guardar, puedeCambiar } = useDatos();
  const editable = !puedeCambiar || puedeCambiar('parcelas');
  const nombre = crearNombres();
  const parcelas = [...datos.parcelas].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const [idParcela, setIdParcela] = useState(parcelaId || (parcelas[0] && parcelas[0].id));
  const [celda, setCelda] = useState(0);
  const parcela = parcelas.find((p) => p.id === idParcela) || parcelas[0];
  const plano = leerPlano(parcela);
  const actual = Math.min(celda, plano.celdas.length - 1);
  const temporada = temporadaActual(datos.temporadas, hoy());
  const rotacion =
    parcela && temporada ? siguienteRotacion(datos, parcela.id, temporada.id, Number(hoy().slice(5, 7))) : null;

  const puedeSembrar = Boolean(onIr) && !esSencillo() && (!puedeCambiar || puedeCambiar('siembras'));

  function sembrar(valores) {
    onCerrar();
    onIr('siembras', true, { valores });
  }

  function guardarPlano(nuevo) {
    if (!editable) return;
    guardar('parcelas', { ...parcela, plano: nuevo });
  }

  function elegirParcela(id) {
    setIdParcela(id);
    setCelda(0);
  }

  function poner(k) {
    const nuevo = ponerCultivo(plano, actual, k);
    guardarPlano(nuevo);
    const r = relacionesDe(nuevo, actual);
    if (k && r.enemigas.length)
      avisar(mayuscula(nombre(k)) + ' ' + t('se lleva mal con') + ' ' + unirNombres(r.enemigas.map(nombre)) + '.');
    else avisar(k ? mayuscula(nombre(k)) + ' ' + t('puesto') : t('Casilla vaciada'));
  }

  const parejasMalas = parejas(plano, 'enemiga');
  const parejasBuenas = parejas(plano, 'amiga');
  const ocupadas = plano.celdas.filter(Boolean).length;

  return (
    <Pagina titulo={t('Plano del huerto')} onCerrar={onCerrar}>
      {!parcela ? (
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Dibujo tipo="parcelas" />
          <Text style={[estilos.vacio, { marginTop: 14, fontSize: tam(15), lineHeight: tam(22) }]}>
            {t('Primero crea una parcela para dibujar su plano.')}
          </Text>
          {onCrearParcela && editable ? (
            <Pressable
              accessibilityRole="button"
              onPress={onCrearParcela}
              style={[estilos.boton, { marginTop: 16, marginBottom: 16 }]}
            >
              <Text style={estilos.botonTexto}>{t('Crear mi parcela')}</Text>
            </Pressable>
          ) : null}
        </View>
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
          {conTeclado() ? (
            <Text style={est.pista}>
              {t('Con el teclado: flechas para moverte, Intro para elegir y Supr para vaciar.')}
            </Text>
          ) : null}
          <Cuadricula
            plano={plano}
            parcela={parcela}
            actual={actual}
            nombre={nombre}
            onElegir={setCelda}
            onVaciar={() => poner('')}
          />

          {editable ? (
            <RellenarBancal
              key={parcela.id}
              datos={datos}
              parcela={parcela}
              temporada={temporada}
              plano={plano}
              nombre={nombre}
              onPoner={guardarPlano}
            />
          ) : null}
          <View accessibilityLiveRegion="polite" aria-live="polite">
            {parejasMalas.map((p) => (
              <View
                key={p.cultivos.join()}
                style={[estilos.tarjeta, estilos.fila, { gap: 10, backgroundColor: colores.rojoClaro }]}
              >
                <Ionicons name="warning" size={22} color={colores.rojo} />
                <Text style={est.textoAviso}>
                  {mayuscula(unirNombres(p.cultivos.map(nombre))) +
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
                    parejasBuenas.map((p) => unirNombres(p.cultivos.map(nombre))).join('; ') +
                    '.'}
                </Text>
              </View>
            ) : null}
            {ocupadas > 1 && !parejasMalas.length ? (
              <Text style={est.textoBien}>{t('Todo bien: no hay plantas juntas que se lleven mal.')}</Text>
            ) : null}
          </View>

          {puedeSembrar ? (
            <PasarASiembras
              key={'sembrar' + parcela.id}
              datos={datos}
              parcela={parcela}
              plano={plano}
              nombre={nombre}
              onSembrar={sembrar}
            />
          ) : null}
          <SelectorCultivo
            datos={datos}
            parcela={parcela}
            temporada={temporada}
            plano={plano}
            casilla={actual}
            nombre={nombre}
            onElegir={poner}
          />
        </>
      )}
    </Pagina>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    rotacion: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginBottom: 12 },
    rotacionTexto: { flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    explicacion: { fontSize: tam(14), color: colores.gris, lineHeight: tam(20), marginBottom: 12 },
    chipsSeparados: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
    filaLeyenda: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
    pista: { fontSize: tam(12), color: colores.gris, marginBottom: 8 },
    textoAviso: { flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    textoBien: { fontSize: tam(14), color: colores.verde, marginBottom: 10 },
  }),
);
