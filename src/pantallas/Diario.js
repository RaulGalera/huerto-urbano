import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Casilla from '../componentes/Casilla';
import Chips from '../componentes/Chips';
import Dibujo from '../componentes/Dibujo';
import Foto from '../componentes/Foto';
import IconoCultivo from '../componentes/IconoCultivo';
import Logros from '../componentes/Logros';
import Pagina from '../componentes/Pagina';
import { hoy, useDatos } from '../datos';
import { DIAS_POR_PAGINA, diasDelDiario, recuerdos } from '../diario';
import { colores, estilos, tam, porTema } from '../estilos';
import { tituloMes } from '../grupos';
import { t } from '../idioma';
import { ICONOS } from '../modo';
import { usePorPartes } from '../porPartes';
import { fechaLarga, verKilos, verFecha } from '../util';

function titulo(x) {
  if (x.tipo === 'siembra') return t('Siembra de') + ' ' + x.nombre;
  if (x.tipo === 'cosecha')
    return t(x.primera ? 'Primera cosecha de' : 'Cosecha de') + ' ' + x.nombre + ': ' + verKilos(x.kilos);
  if (x.tipo === 'plaga') return x.nombre + (x.planta ? ' ' + t('en') + ' ' + x.planta : '');
  return t('Riego');
}

function detalle(x) {
  const partes = [x.lugar];
  if (x.cantidad) partes.push(x.cantidad + ' ' + t(x.cantidad === 1 ? 'planta' : 'plantas'));
  if (x.tratamiento) partes.push(t('Tratamiento:') + ' ' + x.tratamiento);
  return partes.filter(Boolean).join(' - ');
}

function Entrada({ x, conFecha }) {
  const est = crearEstilos();
  const icono = x.tipo === 'riego' ? ICONOS.riegos : ICONOS.plagas;
  const color = x.tipo === 'riego' ? colores.agua : colores.naranja;
  return (
    <View style={est.entrada}>
      {x.tipo === 'siembra' || x.tipo === 'cosecha' ? (
        <IconoCultivo cultivo={x.cultivo} tamano={38} />
      ) : (
        <View style={[est.icono, { backgroundColor: color + '24' }]}>
          <Ionicons name={icono} size={20} color={color} />
        </View>
      )}
      <View style={est.lleno}>
        <Text style={est.titulo}>{titulo(x)}</Text>
        <Text style={est.detalle}>{(conFecha ? verFecha(x.fecha) + ' - ' : '') + detalle(x)}</Text>
        {x.notas ? <Text style={est.notas}>{x.notas}</Text> : null}
        {x.fotos.length ? (
          <View style={est.fotos}>
            {x.fotos.map((id, i) => (
              <Foto key={id} id={id} etiqueta={t('Foto') + ' ' + (i + 1) + ', ' + x.nombre} style={est.foto} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Dias({ datos }) {
  const est = crearEstilos();
  const [parcela, setParcela] = useState('todas');
  const [conRiegos, setConRiegos] = useState(false);
  const [paginas, setPaginas] = useState(1);
  const dias = diasDelDiario(datos, { parcelaId: parcela === 'todas' ? null : parcela, conRiegos, hasta: hoy() });
  const visibles = dias.slice(0, paginas * DIAS_POR_PAGINA);
  const dibujados = usePorPartes(visibles, 5);
  const antes = recuerdos(datos, hoy());

  return (
    <>
      {antes.length ? (
        <View style={[estilos.tarjeta, est.recuerdo]}>
          <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
            {t('Hace un año por estas fechas')}
          </Text>
          {antes.map((x) => (
            <Entrada key={x.id} x={x} conFecha />
          ))}
        </View>
      ) : null}
      {datos.parcelas.length > 1 ? (
        <Chips
          abajo={6}
          opciones={[{ id: 'todas', texto: t('Todas') }, ...datos.parcelas.map((p) => ({ id: p.id, texto: p.nombre }))]}
          valor={parcela}
          onCambiar={(id) => {
            setParcela(id);
            setPaginas(1);
          }}
        />
      ) : null}
      {datos.riegos.length ? (
        <Casilla marcada={conRiegos} onCambiar={setConRiegos} texto={t('Ver también los riegos')} />
      ) : null}
      {dibujados.map((d, i) => {
        const mes = tituloMes(d.fecha);
        const cambia = !i || tituloMes(visibles[i - 1].fecha) !== mes;
        return (
          <View key={d.fecha}>
            {cambia ? (
              <Text style={est.mes} accessibilityRole="header" aria-level={2}>
                {mes}
              </Text>
            ) : null}
            <View style={estilos.tarjeta}>
              <Text style={est.dia} accessibilityRole="header" aria-level={3}>
                {fechaLarga(d.fecha)}
              </Text>
              {d.entradas.map((x) => (
                <Entrada key={x.id} x={x} />
              ))}
            </View>
          </View>
        );
      })}
      {visibles.length ? null : (
        <View style={est.vacio}>
          <Dibujo tipo="siembras" />
          <Text style={estilos.vacio}>{t('Aquí irá saliendo lo que siembres, coseches y veas en el huerto.')}</Text>
        </View>
      )}
      {visibles.length < dias.length ? (
        <Pressable accessibilityRole="button" onPress={() => setPaginas(paginas + 1)} style={estilos.botonSecundario}>
          <Text style={estilos.botonSecundarioTexto}>{t('Ver días anteriores')}</Text>
        </Pressable>
      ) : null}
    </>
  );
}

export default function Diario({ onCerrar }) {
  const { datos } = useDatos();
  const [vista, setVista] = useState('dias');
  return (
    <Pagina titulo={t('Diario del huerto')} onCerrar={onCerrar}>
      <Chips
        opciones={[
          { id: 'dias', texto: t('Día a día') },
          { id: 'logros', texto: t('Logros') },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {vista === 'dias' ? <Dias datos={datos} /> : <Logros datos={datos} />}
    </Pagina>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    entrada: { flexDirection: 'row', gap: 12, marginTop: 12, alignItems: 'flex-start' },
    icono: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    titulo: { fontSize: tam(15), fontWeight: '600', color: colores.texto },
    detalle: { fontSize: tam(13), color: colores.gris, marginTop: 2 },
    notas: { fontSize: tam(14), color: colores.texto, lineHeight: tam(20), marginTop: 6 },
    fotos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    foto: { width: 120, height: 90, borderRadius: 12 },
    recuerdo: { borderColor: colores.verde },
    mes: { fontSize: tam(18), fontWeight: '700', color: colores.texto, marginTop: 14, marginBottom: 10 },
    dia: { fontSize: tam(13), fontWeight: '700', color: colores.verde },
    vacio: { alignItems: 'center', marginTop: 24 },
  }),
);
