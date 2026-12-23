import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estiloChip, estilos, tam } from '../estilos';
import { hoy, useDatos } from '../datos';
import { delGrupo } from '../indice';
import { fechaCorta, nombrePor, nombreSiembra, numero, ordenarPorFecha, temporadaActual } from '../util';
import { sinRegar } from '../avisos';
import { useCuenta } from '../cuenta';
import { calcularBeneficio, euros, REPARTO } from '../calculos';
import Tiempo from '../componentes/Tiempo';
import Graficas from '../componentes/Graficas';
import FrenteAnterior from '../componentes/FrenteAnterior';
import CompararVariedades from '../componentes/CompararVariedades';
import { estadoSiembra, nombreMes, paraSembrar, tiemposPropios, ultimosDias } from '../cultivos';
import { zonaDe } from '../clima';
import { nombreFicha } from '../guia';
import { t } from '../idioma';
import { esModoSencillo, ICONOS } from '../modo';
import { metodoHabitual } from '../riego';
import { htmlBalance } from '../informe';
import { descargarPdf, nombrePdf } from '../pdf';
import { useEscritorio } from '../ancho';
import IconoCultivo from '../componentes/IconoCultivo';
import Dibujo from '../componentes/Dibujo';
import FilaChips from '../componentes/FilaChips';
import Guia from './Guia';
import { marcado } from '../web';
import { useFestejo } from '../componentes/Festejo';
import CabeceraHuerto from '../componentes/CabeceraHuerto';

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

function Linea({ texto, valor, color, negrita }) {
  return (
    <View style={[estilos.fila, { justifyContent: 'space-between', gap: 12, marginTop: 8 }]}>
      <Text style={{ flex: 1, fontSize: tam(14), color: colores.texto, fontWeight: negrita ? '700' : '400' }}>
        {texto}
      </Text>
      <Text style={{ fontSize: tam(14), color: color || colores.texto, fontWeight: negrita ? '700' : '600' }}>
        {valor}
      </Text>
    </View>
  );
}

export default function Resumen({ onPerfil, onIr }) {
  const est = crearEstilos();
  const { datos, guardar, guardarAjustes, guardarLluvias } = useDatos();
  const { festejar } = useFestejo();
  const guardarUbicacion = useCallback((ciudad) => guardarAjustes({ ciudad }), [guardarAjustes]);
  const { usuario, config, esAdmin } = useCuenta();
  const completo = !esModoSencillo(usuario);
  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const actual = temporadaActual(temporadas, hoy());
  const [elegidaGuardada, setElegida] = useState(null);
  const [guia, setGuia] = useState(false);
  const elegida = temporadas.some((x) => x.id === elegidaGuardada)
    ? elegidaGuardada
    : actual
      ? actual.id
      : temporadas[0]
        ? temporadas[0].id
        : null;

  const siembras = datos.siembras.filter((s) => s.temporadaId === elegida);
  const cosechas = siembras.flatMap((s) => delGrupo(datos.cosechas, 'siembraId', s.id));
  const totalKilos = cosechas.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
  const tiempos = tiemposPropios(datos);
  const listas = siembras.filter((s) => {
    const e = estadoSiembra(s, datos.cosechas, hoy(), tiempos);
    return e && e.lista;
  });
  const proximas = siembras
    .map((s) => ({ s, e: estadoSiembra(s, datos.cosechas, hoy(), tiempos) }))
    .filter((x) => x.e && !x.e.cosechada && x.e.faltan > 0 && x.e.faltan <= 14)
    .sort((a, b) => a.e.faltan - b.e.faltan);
  const mes = Number(hoy().slice(5, 7));
  const zona = zonaDe(datos.ajustes);
  const sembrarAhora = paraSembrar(mes, zona);
  const seAcaba = ultimosDias(hoy(), zona);
  const cuentas = calcularBeneficio(
    datos,
    config,
    datos.temporadas.find((x) => x.id === elegida),
  );

  async function pdf() {
    const temporada = datos.temporadas.find((x) => x.id === elegida);
    try {
      const html = htmlBalance(datos, config, temporada, usuario ? usuario.nombre : '', hoy());
      await descargarPdf(html, nombrePdf(t('Balance') + ' ' + temporada.nombre, hoy()));
    } catch (e) {
      Alert.alert(t('No se pudo crear el PDF'), String((e && e.message) || e));
    }
  }

  const avisos = sinRegar(datos, hoy());
  const { escritorio } = useEscritorio();

  const columnaIzquierda = (
    <>
      <Tiempo
        ciudad={datos.ajustes && datos.ajustes.ciudad}
        onUbicacion={guardarUbicacion}
        onLluvias={guardarLluvias}
      />

      <View style={est.botones}>
        <Dato valor={datos.parcelas.length} texto={t('Parcelas')} icono={ICONOS.parcelas} color={colores.lila} />
        <Dato valor={siembras.length} texto={t('Siembras')} icono={ICONOS.siembras} color={colores.verde} />
        <Dato valor={numero(totalKilos)} texto={t('Kilos totales')} icono={ICONOS.cosechas} color={colores.terracota} />
      </View>

      <View style={[estilos.tarjeta, { marginTop: 16 }]}>
        <View style={[estilos.fila, { gap: 8, marginBottom: 4 }]}>
          <Ionicons name="calendar-outline" size={20} color={colores.verde} />
          <Text style={est.subtitulo}>{t('Calendario del huerto')}</Text>
        </View>
        {listas.length > 0 ? (
          listas.map((s) => (
            <View key={s.id} style={[estilos.fila, { gap: 6, marginTop: 8 }]}>
              <IconoCultivo cultivo={s.cultivo} tamano={30} />
              <Text style={est.textoFila}>
                {nombreSiembra(s)} ({nombrePor(datos.parcelas, s.parcelaId)}) {t('lista para cosechar')}
              </Text>
            </View>
          ))
        ) : (
          <Text style={estilos.tarjetaTexto}>{t('Ninguna siembra pendiente de cosechar.')}</Text>
        )}
        {proximas.map((x) => (
          <View key={x.s.id} style={[estilos.fila, { gap: 6, marginTop: 8 }]}>
            <IconoCultivo cultivo={x.s.cultivo} tamano={30} />
            <Text style={est.textoFila}>
              {nombreSiembra(x.s)} {t('en')} {x.e.faltan} {t(x.e.faltan === 1 ? 'día' : 'días')}
            </Text>
          </View>
        ))}
        <Text style={[estilos.etiqueta, { marginTop: 14 }]}>
          {t('Para sembrar en')} {t(nombreMes(mes))}
        </Text>
        <Text style={est.mes}>{sembrarAhora.map((k) => nombreFicha(k)).join(', ')}</Text>
        {seAcaba.length ? (
          <>
            <Text style={[estilos.etiqueta, { marginTop: 14 }]}>{t('Últimos días para sembrar')}</Text>
            <Text style={est.mes}>
              {seAcaba
                .map((x) => nombreFicha(x.clave) + ' (' + t('hasta el') + ' ' + fechaCorta(x.hasta) + ')')
                .join(', ')}
            </Text>
          </>
        ) : null}
      </View>
    </>
  );

  const columnaDerecha = (
    <>
      <Graficas datos={datos} config={config} temporada={datos.temporadas.find((x) => x.id === elegida)} />

      {elegida ? (
        <View style={[estilos.tarjeta, { paddingBottom: 18 }]}>
          <View style={[estilos.fila, { gap: 8, marginBottom: 4 }]}>
            <Ionicons name="cash-outline" size={20} color={colores.verde} />
            <Text style={est.subtituloFila}>{t('Beneficio de la temporada')}</Text>
            <Pressable
              onPress={pdf}
              style={[estilos.fila, { gap: 4, minHeight: 44, minWidth: 44, justifyContent: 'flex-end' }]}
              accessibilityRole="button"
              accessibilityLabel={t('Descargar PDF')}
            >
              <Ionicons name="download-outline" size={18} color={colores.verde} />
              <Text style={est.enlace}>PDF</Text>
            </Pressable>
          </View>
          {cuentas.ventas > 0 ? (
            <Linea texto={t('Ventas')} valor={euros(cuentas.ventas)} color={colores.verde} />
          ) : null}
          <Linea
            texto={t('Ahorro por consumo propio (precio de mercado)')}
            valor={euros(cuentas.ahorro)}
            color={colores.verde}
          />
          <Linea
            texto={t('Agua') + ' (' + numero(cuentas.litros, 0) + ' L)'}
            valor={euros(-cuentas.agua)}
            color={colores.rojo}
          />
          <Linea texto={t('Gastos de las parcelas')} valor={euros(-cuentas.gastos)} color={colores.rojo} />
          {cuentas.impuestos > 0 ? (
            <Linea texto={t('Impuestos sobre las ventas')} valor={euros(-cuentas.impuestos)} color={colores.rojo} />
          ) : null}
          <View style={est.separador} />
          <Linea
            texto={t('Beneficio')}
            valor={euros(cuentas.beneficio)}
            color={cuentas.beneficio >= 0 ? colores.verde : colores.rojo}
            negrita
          />
          {cuentas.porParcela.length > 0 ? (
            <View style={est.bloque}>
              <Text style={[estilos.etiqueta, { marginTop: 0 }]}>{t('Por parcela')}</Text>
              {cuentas.porParcela.map((x) => (
                <Linea
                  key={x.parcela.id}
                  texto={x.parcela.nombre}
                  valor={euros(x.beneficio)}
                  color={x.beneficio >= 0 ? colores.verde : colores.rojo}
                />
              ))}
            </View>
          ) : null}
          {cuentas.porCultivo.length > 0 ? (
            <View style={est.bloque}>
              <Text style={[estilos.etiqueta, { marginTop: 0 }]}>{t('Por cultivo')}</Text>
              {cuentas.porCultivo.map((x) => (
                <Linea
                  key={x.clave}
                  texto={x.nombre}
                  valor={euros(x.beneficio)}
                  color={x.beneficio >= 0 ? colores.verde : colores.rojo}
                />
              ))}
              {cuentas.sinSiembras > 0 ? (
                <Linea texto={t('Parcelas sin siembras')} valor={euros(-cuentas.sinSiembras)} color={colores.rojo} />
              ) : null}
              <Text style={[estilos.tarjetaTexto, { marginTop: 10 }]}>{t(REPARTO)}</Text>
            </View>
          ) : null}
          {cuentas.sinPrecio.length > 0 ? (
            <Text style={[estilos.tarjetaTexto, { color: colores.naranja, marginTop: 12 }]}>
              {t('Sin precio de mercado:')} {cuentas.sinPrecio.join(', ')}.{' '}
              {t(esAdmin ? 'Añádelo en el modo admin.' : 'Pide al administrador que lo añada.')}
            </Text>
          ) : null}
        </View>
      ) : null}
    </>
  );

  const comparaciones = (
    <>
      <FrenteAnterior datos={datos} config={config} temporada={datos.temporadas.find((x) => x.id === elegida)} />
      <CompararVariedades datos={datos} />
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

      <Text style={[estilos.etiqueta, { marginTop: 0 }]}>{t('Temporada')}</Text>
      {temporadas.length === 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onIr && onIr('temporadas', true)}
          style={[
            estilos.tarjeta,
            estilos.fila,
            { gap: 12, marginBottom: 0, borderStyle: 'dashed', borderColor: colores.verde },
          ]}
        >
          <Ionicons name="calendar-outline" size={24} color={colores.verde} />
          <Text style={[estilos.tarjetaTexto, { flex: 1, marginTop: 0, fontSize: tam(14), color: colores.texto }]}>
            {t('Crea una temporada para ver el resumen.')}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colores.verde} />
        </Pressable>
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
      )}

      {completo && avisos.length > 0 ? (
        <View style={est.alerta}>
          <Ionicons name="alert-circle" size={22} color={colores.rojo} style={est.alertaIcono} />
          <View style={est.lleno}>
            <Text style={est.alertaTitulo}>{t('Toca regar')}</Text>
            {avisos.map((a) => (
              <View key={a.parcela.id} style={[estilos.fila, est.filaAlerta]}>
                <Text style={[est.textoFila, est.textoAlerta]}>
                  {a.parcela.nombre} - {a.dias === null ? t('nunca regada') : a.dias + ' ' + t('días sin riego')} (
                  {t('pide agua cada')} {a.cada} {t(a.cada === 1 ? 'día' : 'días')})
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('Regar hoy') + ' ' + a.parcela.nombre}
                  onPress={() => {
                    guardar('riegos', {
                      parcelaId: a.parcela.id,
                      fecha: hoy(),
                      litros: '',
                      metodo: metodoHabitual(datos, a.parcela.id),
                    });
                    festejar('riego');
                  }}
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
                  <Text style={est.enlacePequeno}>{t('Regar hoy')}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {completo ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setGuia(true)}
          style={[estilos.tarjeta, estilos.fila, { gap: 12, marginTop: 16, marginBottom: 0 }]}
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

      {escritorio ? (
        <View style={est.columnas}>
          <View style={est.lleno}>
            {columnaIzquierda}
            {comparaciones}
          </View>
          <View style={est.columnaDerecha}>{columnaDerecha}</View>
        </View>
      ) : (
        <>
          {columnaIzquierda}
          {columnaDerecha}
          {comparaciones}
        </>
      )}
      {guia ? <Guia onCerrar={() => setGuia(false)} /> : null}
    </ScrollView>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    datoIcono: {
      width: 38,
      height: 38,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    cifra: { fontSize: tam(24), fontWeight: '700', color: colores.texto },
    botones: { flexDirection: 'row', gap: 6, marginTop: 16 },
    subtitulo: { fontSize: tam(16), fontWeight: '600', color: colores.texto },
    filaAlerta: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 6 },
    textoAlerta: { flexGrow: 1, flexShrink: 1, flexBasis: tam(170) },
    textoFila: { color: colores.texto, fontSize: tam(14), flex: 1 },
    mes: { color: colores.texto, fontSize: tam(14) },
    subtituloFila: { fontSize: tam(16), fontWeight: '600', color: colores.texto, flex: 1 },
    enlace: { color: colores.verde, fontSize: tam(13), fontWeight: '600' },
    separador: { height: 1, backgroundColor: colores.borde, marginTop: 10 },
    bloque: { marginTop: 14 },
    lleno: { flex: 1 },
    alerta: { backgroundColor: colores.rojoClaro, borderRadius: 10, padding: 14, marginTop: 18, flexDirection: 'row' },
    alertaIcono: { marginRight: 12 },
    alertaTitulo: { color: colores.rojo, fontWeight: '600', fontSize: tam(14), marginBottom: 6 },
    enlacePequeno: { color: colores.verde, fontSize: tam(14), fontWeight: '600' },
    columnas: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
    columnaDerecha: { flex: 1, marginTop: 16 },
  });
}
