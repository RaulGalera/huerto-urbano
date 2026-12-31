import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estiloChip, estilos, tam, porTema } from '../estilos';
import { hoy, useDatos } from '../datos';
import { delGrupo } from '../indice';
import { cifraKilos, ordenarPorFecha, temporadaActual } from '../util';
import { siembrasVivas } from '../vivas';
import { sinRegar } from '../avisos';
import { useCuenta } from '../cuenta';
import Tiempo from '../componentes/Tiempo';
import Graficas from '../componentes/Graficas';
import CalendarioHuerto from '../componentes/CalendarioHuerto';
import BeneficioTemporada from '../componentes/BeneficioTemporada';
import FrenteAnterior from '../componentes/FrenteAnterior';
import CompararVariedades from '../componentes/CompararVariedades';
import { t } from '../idioma';
import { esModoSencillo, ICONOS } from '../modo';
import { useEscritorio } from '../ancho';
import Dibujo from '../componentes/Dibujo';
import FilaChips from '../componentes/FilaChips';
import { Guia } from './aparte';
import { marcado } from '../web';
import { useRegar } from '../useRegar';
import CabeceraHuerto from '../componentes/CabeceraHuerto';
import SiguientePaso from '../componentes/SiguientePaso';

function Dato({ valor, texto, icono, color }) {
  const est = crearEstilos();
  return (
    <View style={[estilos.tarjeta, { flex: 1, alignItems: 'center', paddingVertical: 12, marginBottom: 0 }]}>
      <View style={[est.datoIcono, { backgroundColor: color + '24' }]}>
        <Ionicons name={icono} size={20} color={color} />
      </View>
      <Text style={est.cifra}>{valor}</Text>
      <Text style={[estilos.tarjetaTexto, { marginTop: 4 }]}>{texto}</Text>
    </View>
  );
}

const SIEMBRAS_CON_SOLTURA = 5;

export default function Resumen({ onPerfil, onIr }) {
  const est = crearEstilos();
  const { datos, guardarAjustes, guardarLluvias } = useDatos();
  const { regar } = useRegar();
  const guardarUbicacion = useCallback((ciudad) => guardarAjustes({ ciudad }), [guardarAjustes]);
  const { usuario, config } = useCuenta();
  const completo = !esModoSencillo(usuario);
  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const actual = temporadaActual(temporadas, hoy());
  const [elegidaGuardada, setElegida] = useState(null);
  const [guia, setGuia] = useState(false);
  const deAhora = actual || temporadas[0];
  const temporada = temporadas.find((x) => x.id === elegidaGuardada) || deAhora;
  const elegida = temporada ? temporada.id : null;
  const siembras = datos.siembras.filter((s) => s.temporadaId === elegida);
  const cosechas = siembras.flatMap((s) => delGrupo(datos.cosechas, 'siembraId', s.id));
  const totalKilos = cosechas.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
  const avisos = sinRegar(datos, hoy());
  const { escritorio } = useEscritorio();

  const ahora = (
    <View style={escritorio ? est.columnas : null}>
      <View style={escritorio ? est.lleno : null}>
        <Tiempo
          ciudad={datos.ajustes && datos.ajustes.ciudad}
          onUbicacion={guardarUbicacion}
          onLluvias={guardarLluvias}
        />
      </View>
      <View style={escritorio ? est.lleno : null}>
        <CalendarioHuerto datos={datos} siembras={siembrasVivas(datos, hoy())} />
      </View>
    </View>
  );

  const eleccion =
    temporadas.length === 0 ? (
      <Pressable
        accessibilityRole="button"
        onPress={() => onIr('temporadas', true)}
        style={[estilos.tarjeta, estilos.fila, est.sinTemporada]}
      >
        <Ionicons name="calendar-outline" size={24} color={colores.verde} />
        <Text style={[estilos.tarjetaTexto, { flex: 1, marginTop: 0, fontSize: tam(14), color: colores.texto }]}>
          {t('Crea una temporada para ver el resumen.')}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={colores.verde} />
      </Pressable>
    ) : temporadas.length === 1 ? (
      <Text style={[estilos.tarjetaTexto, { marginTop: 0 }]}>{temporada.nombre}</Text>
    ) : (
      <FilaChips contentContainerStyle={{ gap: 8 }}>
        {temporadas.map((x) => {
          const e = estiloChip(x.id === elegida);
          return (
            <Pressable
              accessibilityRole="button"
              {...marcado(x.id === elegida)}
              key={x.id}
              style={e.caja}
              onPress={() => setElegida(x.id)}
            >
              <Text style={e.texto}>{x.nombre}</Text>
            </Pressable>
          );
        })}
      </FilaChips>
    );

  const comparaciones = (
    <>
      <FrenteAnterior datos={datos} config={config} temporada={temporada} />
      <CompararVariedades datos={datos} />
    </>
  );

  const deTemporada = (
    <>
      <Text style={[estilos.subtitulo, est.subtitulo]} accessibilityRole="header" aria-level={2}>
        {t('Resumen de la temporada')}
      </Text>
      {eleccion}
      <View style={est.botones}>
        <Dato valor={datos.parcelas.length} texto={t('Parcelas')} icono={ICONOS.parcelas} color={colores.lila} />
        <Dato valor={siembras.length} texto={t('Siembras')} icono={ICONOS.siembras} color={colores.verde} />
        <Dato
          valor={cifraKilos(totalKilos)}
          texto={t('Kilos totales')}
          icono={ICONOS.cosechas}
          color={colores.terracota}
        />
      </View>
      <View style={escritorio ? est.columnas : null}>
        <View style={escritorio ? est.lleno : null}>
          <Graficas datos={datos} config={config} temporada={temporada} />
          {escritorio ? comparaciones : null}
        </View>
        <View style={escritorio ? est.lleno : null}>
          {temporada ? <BeneficioTemporada datos={datos} config={config} temporada={temporada} /> : null}
          {escritorio ? null : comparaciones}
        </View>
      </View>
    </>
  );

  if (!completo && !datos.siembras.length)
    return (
      <ScrollView
        style={est.lleno}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}
      >
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Estadísticas y dinero')}
        </Text>
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Dibujo tipo="cosechas" />
          <Text style={[estilos.vacio, { marginTop: 16 }]}>
            {t('Cuando apuntes tus plantas y lo que recoges, aquí verás los kilos y el dinero que ahorras.')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onIr('siembras', true)}
            style={[estilos.boton, { marginTop: 16, paddingHorizontal: 24 }]}
          >
            <Text style={estilos.botonTexto}>{t('Apuntar una siembra')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    );

  return (
    <ScrollView style={est.lleno} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 30 }}>
      {completo ? (
        <CabeceraHuerto onPerfil={onPerfil} />
      ) : (
        <Text style={estilos.titulo} accessibilityRole="header" aria-level={1}>
          {t('Estadísticas y dinero')}
        </Text>
      )}

      {completo ? <SiguientePaso datos={datos} onIr={(clave) => onIr(clave, true)} /> : null}

      {completo && avisos.length > 0 ? (
        <View style={est.alerta}>
          <Ionicons name="alert-circle" size={22} color={colores.rojo} style={est.alertaIcono} />
          <View style={est.lleno}>
            <Text style={est.alertaTitulo}>{t('Toca regar')}</Text>
            {avisos.map((a) => (
              <View key={a.parcela.id} style={[estilos.fila, est.filaAlerta]}>
                <Text style={[est.textoFila, est.textoAlerta]}>
                  {a.parcela.nombre} -{' '}
                  {a.dias === null
                    ? t('nunca regada')
                    : a.dias + ' ' + t(a.dias === 1 ? 'día sin riego' : 'días sin riego')}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('Ya he regado') + ' ' + a.parcela.nombre}
                  onPress={() => regar([a.parcela])}
                  style={[
                    estilos.fila,
                    {
                      gap: 4,
                      backgroundColor: colores.superficie,
                      borderRadius: 14,
                      minHeight: 44,
                      paddingHorizontal: 14,
                      borderWidth: 1,
                      borderColor: colores.borde,
                    },
                  ]}
                >
                  <Ionicons name="water" size={18} color={colores.verde} />
                  <Text style={est.enlacePequeno}>{t('Ya he regado')}</Text>
                </Pressable>
              </View>
            ))}
            {avisos.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => regar(avisos.map((a) => a.parcela))}
                style={[estilos.botonSecundario, { marginTop: 12 }]}
              >
                <Text style={estilos.botonSecundarioTexto}>{t('Las he regado todas')}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {completo && datos.siembras.length < SIEMBRAS_CON_SOLTURA ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setGuia(true)}
          style={[estilos.tarjeta, estilos.fila, { gap: 12 }]}
        >
          <Ionicons name="book-outline" size={24} color={colores.verde} />
          <View style={est.lleno}>
            <Text style={estilos.tarjetaTitulo}>{t('¿Empiezas en el huerto?')}</Text>
            <Text style={[estilos.tarjetaTexto, { marginTop: 2 }]}>
              {t('Guía de cultivos')}: {t('Consejos para principiantes y una ficha de cada cultivo.')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colores.verde} />
        </Pressable>
      ) : null}

      {completo ? ahora : deTemporada}
      {!completo ? ahora : datos.siembras.length ? deTemporada : null}
      {guia ? <Guia onCerrar={() => setGuia(false)} /> : null}
    </ScrollView>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    datoIcono: {
      width: 38,
      height: 38,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    cifra: { fontSize: tam(24), fontWeight: '700', color: colores.texto },
    botones: { flexDirection: 'row', gap: 6, marginTop: 14, marginBottom: 12 },
    filaAlerta: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 6 },
    textoAlerta: { flexGrow: 1, flexShrink: 1, flexBasis: tam(130) },
    textoFila: { color: colores.texto, fontSize: tam(14), flex: 1 },
    lleno: { flex: 1 },
    alerta: {
      backgroundColor: colores.rojoClaro,
      borderRadius: 10,
      padding: 14,
      marginBottom: 16,
      flexDirection: 'row',
    },
    alertaIcono: { marginRight: 12 },
    alertaTitulo: { color: colores.rojo, fontWeight: '600', fontSize: tam(14), marginBottom: 6 },
    enlacePequeno: { color: colores.verde, fontSize: tam(14), fontWeight: '600' },
    columnas: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
    subtitulo: { marginTop: 24, marginBottom: 10 },
    sinTemporada: { gap: 12, marginBottom: 0, borderStyle: 'dashed', borderColor: colores.verde },
  }),
);
