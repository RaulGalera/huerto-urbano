import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Chips from '../componentes/Chips';
import IconoCultivo from '../componentes/IconoCultivo';
import Pagina from '../componentes/Pagina';
import { aniosConDatos, barrasDelAnio, filasCultivos, mesesDeCosecha, posicionEnAnio } from '../calendarioAnual';
import { textoZona, zonaDe } from '../clima';
import { cuandoMeses } from '../consejos';
import { nombreMes } from '../cultivos';
import { hoy, useDatos } from '../datos';
import { colores, estilos, tam } from '../estilos';
import { MESES_CORTOS } from '../graficas';
import { nombreFicha } from '../guia';
import { idioma, t } from '../idioma';
import { fechaCorta, verFecha } from '../util';
import { marcado } from '../web';

const MESES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function mesesCortos() {
  return MESES_CORTOS[idioma()] || MESES_CORTOS.es;
}

function BotonSembrar({ nombre, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('Sembrar') + ' ' + nombre}
      onPress={onPress}
      style={[estilos.botonSecundario, { minHeight: 44, paddingVertical: 6 }]}
    >
      <Text style={estilos.botonSecundarioTexto}>{t('Sembrar')}</Text>
    </Pressable>
  );
}

function Cabecera({ mes, onMes }) {
  const est = crearEstilos();
  return (
    <View style={est.cabecera}>
      {MESES.map((m) => {
        const letra = <Text style={[est.letra, m === mes && est.letraActiva]}>{mesesCortos()[m - 1].charAt(0)}</Text>;
        if (!onMes)
          return (
            <View key={m} aria-hidden style={est.mes}>
              {letra}
            </View>
          );
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityLabel={t('Ver solo') + ' ' + t(nombreMes(m))}
            {...marcado(m === mes)}
            onPress={() => onMes(m === mes ? null : m)}
            style={[est.mes, est.mesBoton, m === mes && est.mesActivo]}
          >
            {letra}
          </Pressable>
        );
      })}
    </View>
  );
}

function Leyenda({ partes }) {
  const est = crearEstilos();
  return (
    <View style={est.leyenda}>
      {partes.map((p) => (
        <View key={p.texto} style={[estilos.fila, { gap: 6 }]}>
          <View style={[est.muestra, { backgroundColor: p.color }]} />
          <Text style={est.leyendaTexto}>{p.texto}</Text>
        </View>
      ))}
    </View>
  );
}

function Meses({ datos, onSembrar }) {
  const est = crearEstilos();
  const meses = mesesDeCosecha(datos, hoy());
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
        {t('¿Qué meses tendrás cosecha?')}
      </Text>
      <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), lineHeight: tam(20) }]}>
        {t('Según lo que tienes sembrado. En los meses vacíos te decimos qué puedes sembrar a tiempo.')}
      </Text>
      {meses.map((m) => (
        <View key={m.clave} style={est.mesFila}>
          <View style={est.mesTitulo}>
            <Ionicons
              name={m.cultivos.length ? 'basket' : 'basket-outline'}
              size={18}
              color={m.cultivos.length ? colores.verde : colores.gris}
            />
            <Text style={est.mesNombre}>
              {t(nombreMes(m.mes))} {m.anio}
            </Text>
          </View>
          {m.cultivos.length ? <Text style={est.texto}>{m.cultivos.join(', ')}</Text> : null}
          {!m.cultivos.length && !m.ideas.length ? (
            <Text style={est.textoSuave}>{t('Sin cosecha. Ya no da tiempo a sembrar nada para este mes.')}</Text>
          ) : null}
          {m.ideas.length ? (
            <Text style={est.textoSuave}>{t('Sin cosecha. Para tener algo, puedes sembrar:')}</Text>
          ) : null}
          {m.ideas.map((i) => {
            const nombre = nombreFicha(i.clave, idioma());
            const ya = i.sembrar <= hoy();
            return (
              <View key={i.clave} style={est.idea}>
                <IconoCultivo cultivo={i.clave} tamano={34} />
                <View style={est.lleno}>
                  <Text style={est.nombre}>{nombre}</Text>
                  <Text style={est.textoSuave}>
                    {ya ? t('Siémbralo ya') : t('Hacia el') + ' ' + fechaCorta(i.sembrar)}
                    {i.tienes ? ' - ' + t('tienes semillas') : ''}
                  </Text>
                </View>
                {ya ? <BotonSembrar nombre={nombre} onPress={() => onSembrar(nombre)} /> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function textoBarra(b) {
  const partes = [b.nombre, t('sembrado el') + ' ' + verFecha(b.desde)];
  if (b.cosechas.length) partes.push(t('cosechado hasta el') + ' ' + verFecha(b.hasta));
  else if (b.prevista) partes.push(t('cosecha hacia el') + ' ' + verFecha(b.prevista));
  return partes.join(', ');
}

function MiHuerto({ datos, onSembrar }) {
  const est = crearEstilos();
  const actual = Number(hoy().slice(0, 4));
  const [anio, setAnio] = useState(actual);
  const anios = aniosConDatos(datos, hoy());
  const barras = barrasDelAnio(datos, anio);
  const linea = anio === actual ? posicionEnAnio(hoy(), anio) * 100 + '%' : null;
  return (
    <>
      <Meses datos={datos} onSembrar={onSembrar} />
      <View style={estilos.tarjeta}>
        <Text style={[estilos.tarjetaTitulo, { marginBottom: 10 }]} accessibilityRole="header" aria-level={2}>
          {t('Tus siembras en el año')}
        </Text>
        {anios.length > 1 ? (
          <Chips opciones={anios.map((a) => ({ id: a, texto: String(a) }))} valor={anio} onCambiar={setAnio} />
        ) : null}
        {barras.length ? (
          <>
            <Leyenda
              partes={[
                { color: colores.verde, texto: t('Creciendo') },
                { color: colores.terracota, texto: t('Cosecha') },
              ]}
            />
            <Cabecera />
            {barras.map((b) => (
              <View key={b.id} style={est.filaBarra} accessible accessibilityLabel={textoBarra(b)}>
                <View style={[estilos.fila, { gap: 8 }]}>
                  <IconoCultivo cultivo={b.siembra.cultivo} tamano={26} />
                  <Text style={est.nombre}>{b.nombre}</Text>
                </View>
                <View style={est.pista}>
                  {linea ? <View style={[est.hoy, { left: linea }]} /> : null}
                  <View style={[est.barra, { left: b.inicio * 100 + '%', width: (b.fin - b.inicio) * 100 + '%' }]} />
                  {(b.cosechas.length ? b.puntos : b.prevista && b.fin < 1 ? [b.fin] : []).map((p, i) => (
                    <View key={i} style={[est.punto, { left: p * 100 + '%' }]} />
                  ))}
                </View>
              </View>
            ))}
            {linea ? <Text style={est.textoSuave}>{t('La raya vertical es hoy.')}</Text> : null}
          </>
        ) : (
          <Text style={estilos.tarjetaTexto}>{t('Este año no hay siembras apuntadas.')}</Text>
        )}
      </View>
    </>
  );
}

function FilaCultivo({ fila, abierta, onPress, onSembrar }) {
  const est = crearEstilos();
  const nombre = nombreFicha(fila.clave, idioma());
  const detalle =
    t('Se siembra') + ' ' + cuandoMeses(fila.siembra) + '. ' + t('Se cosecha') + ' ' + cuandoMeses(fila.cosecha) + '.';
  const enEpoca = fila.siembra.includes(Number(hoy().slice(5, 7)));
  return (
    <View style={est.filaBarra}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={nombre}
        aria-expanded={abierta}
        onPress={onPress}
        style={est.filaBoton}
      >
        <View style={[estilos.fila, { gap: 8 }]}>
          <IconoCultivo cultivo={fila.clave} tamano={26} />
          <Text style={[est.nombre, est.lleno]}>{nombre}</Text>
          <Ionicons name={abierta ? 'chevron-up' : 'chevron-down'} size={18} color={colores.gris} />
        </View>
        <View style={est.casillas}>
          {MESES.map((m) => (
            <View key={m} style={est.casilla}>
              <View style={[est.mitad, fila.siembra.includes(m) && { backgroundColor: colores.verde }]} />
              <View style={[est.mitad, fila.cosecha.includes(m) && { backgroundColor: colores.terracota }]} />
            </View>
          ))}
        </View>
      </Pressable>
      {abierta ? (
        <View style={est.detalle}>
          <Text style={est.texto}>{detalle}</Text>
          {fila.anios ? (
            <Text style={est.textoSuave}>
              {t('Tarda unos')} {fila.anios} {t(fila.anios === 1 ? 'año' : 'años')} {t('en dar la primera cosecha.')}
            </Text>
          ) : null}
          {enEpoca ? <BotonSembrar nombre={nombre} onPress={() => onSembrar(nombre)} /> : null}
        </View>
      ) : null}
    </View>
  );
}

function Todos({ datos, onSembrar }) {
  const est = crearEstilos();
  const [mes, setMes] = useState(null);
  const [abierto, setAbierto] = useState(null);
  const zona = zonaDe(datos.ajustes);
  const filas = filasCultivos(zona, Number(hoy().slice(0, 4)), mes).sort((a, b) =>
    nombreFicha(a.clave, idioma()).localeCompare(nombreFicha(b.clave, idioma())),
  );
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
        {t('Cuándo se siembra y se cosecha')}
      </Text>
      <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), lineHeight: tam(20), marginBottom: 12 }]}>
        {t('Fechas para')} {t(textoZona(zona.zona)).toLowerCase()}. {t('Toca un mes para ver solo lo de ese mes.')}
      </Text>
      <Leyenda
        partes={[
          { color: colores.verde, texto: t('Siembra') },
          { color: colores.terracota, texto: t('Cosecha') },
        ]}
      />
      <Cabecera mes={mes} onMes={setMes} />
      <Text style={[est.textoSuave, { marginTop: 8 }]} accessibilityLiveRegion="polite">
        {filas.length} {t('cultivos')} {mes ? t('en') + ' ' + t(nombreMes(mes)) : ''}
      </Text>
      {filas.map((f) => (
        <FilaCultivo
          key={f.clave}
          fila={f}
          abierta={abierto === f.clave}
          onPress={() => setAbierto(abierto === f.clave ? null : f.clave)}
          onSembrar={onSembrar}
        />
      ))}
    </View>
  );
}

export default function Calendario({ onCerrar, onIr }) {
  const { datos, huerto } = useDatos();
  const [vista, setVista] = useState('mio');

  function sembrar(cultivo) {
    onCerrar();
    onIr('siembras', true, { valores: { cultivo, origen: 'semilla' } });
  }

  return (
    <Pagina titulo={t('Calendario del año')} onCerrar={onCerrar}>
      <Chips
        opciones={[
          { id: 'mio', texto: t(huerto ? 'Este huerto' : 'Mi huerto') },
          { id: 'todos', texto: t('Todos los cultivos') },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {vista === 'mio' ? <MiHuerto datos={datos} onSembrar={sembrar} /> : <Todos datos={datos} onSembrar={sembrar} />}
    </Pagina>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    lleno: { flex: 1 },
    cabecera: { flexDirection: 'row' },
    mes: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mesBoton: { minHeight: 44, borderRadius: 10, marginHorizontal: 1, backgroundColor: colores.verdeClaro },
    mesActivo: { backgroundColor: colores.verde },
    letra: { fontSize: tam(13), fontWeight: '700', color: colores.gris },
    letraActiva: { color: colores.blanco },
    leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 10 },
    leyendaTexto: { fontSize: tam(13), color: colores.texto },
    muestra: { width: 14, height: 14, borderRadius: 4 },
    mesFila: { borderTopWidth: 1, borderColor: colores.borde, marginTop: 12, paddingTop: 12, gap: 6 },
    mesTitulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    mesNombre: { fontSize: tam(15), fontWeight: '700', color: colores.texto, textTransform: 'capitalize' },
    idea: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
    nombre: { fontSize: tam(14), fontWeight: '600', color: colores.texto },
    texto: { fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    textoSuave: { fontSize: tam(13), color: colores.gris, lineHeight: tam(19) },
    filaBarra: { borderTopWidth: 1, borderColor: colores.borde, marginTop: 10, paddingTop: 10 },
    filaBoton: { gap: 8 },
    detalle: { gap: 8, marginTop: 10 },
    pista: {
      height: 14,
      borderRadius: 7,
      backgroundColor: colores.grisClaro,
      marginTop: 8,
      marginBottom: 4,
    },
    barra: { position: 'absolute', top: 0, height: 14, borderRadius: 7, minWidth: 6, backgroundColor: colores.verde },
    punto: {
      position: 'absolute',
      top: 0,
      width: 14,
      height: 14,
      marginLeft: -7,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: colores.superficie,
      backgroundColor: colores.terracota,
    },
    hoy: { position: 'absolute', top: -6, width: 2, height: 26, marginLeft: -1, backgroundColor: colores.texto },
    casillas: { flexDirection: 'row' },
    casilla: { flex: 1, paddingHorizontal: 1, gap: 2 },
    mitad: { height: 8, borderRadius: 3, backgroundColor: colores.grisClaro },
  });
}
