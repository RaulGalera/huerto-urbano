import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import BarraCrecer from '../componentes/BarraCrecer';
import Pagina from '../componentes/Pagina';
import Planta from '../componentes/Planta';
import { ultimaAgua } from '../avisos';
import { crecimiento } from '../crecimiento';
import { estadoSiembra, tiemposPropios } from '../cultivos';
import { hoy, nuevoId, useDatos } from '../datos';
import { colores, estiloChip, estilos, tam } from '../estilos';
import { t } from '../idioma';
import { ICONOS } from '../modo';
import { diasParaRegar, riegoRapido, tieneGoteoAuto } from '../riego';
import { nombreSiembra, ordenarPorFecha, temporadaActual, verFecha } from '../util';
import Diagnostico from './Diagnostico';
import { estadoRiego } from './Parcelas';
import { RESULTADOS } from './Plagas';

function Boton({ texto, icono, color, etiqueta, onPress }) {
  const est = crearEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      onPress={onPress}
      style={[estilos.botonSecundario, est.boton]}
    >
      <Ionicons name={icono} size={20} color={color} />
      <Text style={estilos.botonSecundarioTexto}>{texto}</Text>
    </Pressable>
  );
}

function sinResolver(plaga) {
  return (plaga.resultado || 'pendiente') === 'pendiente';
}

function PlagaAbierta({ plaga, onResultado }) {
  const est = crearEstilos();
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo}>{plaga.problema}</Text>
      <Text style={est.suave}>{[verFecha(plaga.fecha), plaga.tratamiento || t('Sin tratamiento')].join(' - ')}</Text>
      {onResultado ? (
        <>
          <Text style={[est.suave, est.pregunta]}>{t('¿Funcionó?')}</Text>
          <View style={est.respuestas}>
            {RESULTADOS.filter((r) => r.valor !== 'pendiente').map((r) => (
              <Pressable
                key={r.valor}
                accessibilityRole="button"
                accessibilityLabel={t(r.texto) + ': ' + plaga.problema}
                onPress={() => onResultado(r.valor)}
                style={estiloChip(false).caja}
              >
                <Text style={estiloChip(false).texto}>{t(r.texto)}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

export function plantasDeParcela(datos, parcelaId, dia) {
  const actual = temporadaActual(datos.temporadas, dia);
  const tiempos = tiemposPropios(datos);
  return datos.siembras
    .filter((s) => s.parcelaId === parcelaId && (!actual || s.temporadaId === actual.id) && s.fecha <= dia)
    .map((s) => ({
      siembra: s,
      estado: estadoSiembra(s, datos.cosechas, dia, tiempos),
      ...crecimiento(s, datos.cosechas, dia, tiempos),
    }))
    .sort((a, b) => a.siembra.fecha.localeCompare(b.siembra.fecha));
}

function textoEstado(estado) {
  if (!estado) return t('Cultivo sin fecha de cosecha conocida');
  if (estado.cosechada) return t('Ya está dando cosecha');
  if (estado.lista) return t('Lista para cosechar');
  return t('Cosecha estimada:') + ' ' + verFecha(estado.fecha);
}

export default function FichaParcela({ id, onCerrar, onIr }) {
  const est = crearEstilos();
  const { datos, guardar, borrar, puedeCambiar } = useDatos();
  const [apuntado, setApuntado] = useState(null);
  const [diagnostico, setDiagnostico] = useState(false);
  const dia = hoy();
  const parcela = datos.parcelas.find((p) => p.id === id);

  if (!parcela) {
    return (
      <Pagina titulo={t('Parcela no encontrada')} onCerrar={() => onCerrar(false)}>
        <Text style={est.texto}>
          {t(
            'Esta parcela no está en el huerto que tienes abierto. Si es de un huerto compartido, ábrelo en Más, Huerto compartido, y saldrá sola.',
          )}
        </Text>
      </Pagina>
    );
  }

  const agua = ultimaAgua(datos, parcela, dia);
  const goteo = tieneGoteoAuto(parcela);
  const riego = goteo
    ? { texto: t('Goteo automático'), color: colores.verde, icono: 'checkmark-circle' }
    : estadoRiego(agua, diasParaRegar(datos, parcela, dia) || 3);
  const abiertas = ordenarPorFecha(datos.plagas.filter((p) => p.parcelaId === id && sinResolver(p)));
  const plantas = plantasDeParcela(datos, id, dia);
  const puedeRegar = !goteo && puedeCambiar('riegos') && !(agua && agua.dias <= 0 && !agua.lluvia);

  function regar() {
    const riegoId = nuevoId();
    guardar('riegos', { id: riegoId, ...riegoRapido(datos, id, dia) });
    setApuntado(riegoId);
  }

  function deshacer() {
    borrar('riegos', apuntado);
    setApuntado(null);
  }

  function ir(clave, valores) {
    onCerrar(true);
    onIr(clave, true, { valores });
  }

  if (diagnostico)
    return (
      <Diagnostico
        parcelaId={id}
        onCerrar={() => setDiagnostico(false)}
        onApuntar={puedeCambiar('plagas') ? (valores) => ir('plagas', valores) : null}
      />
    );

  return (
    <Pagina titulo={parcela.nombre} onCerrar={() => onCerrar(true)}>
      {parcela.ubicacion ? <Text style={[est.suave, est.lugar]}>{parcela.ubicacion}</Text> : null}
      <View style={estilos.tarjeta}>
        <View style={[estilos.fila, { gap: 8 }]}>
          <Ionicons name={riego.icono} size={22} color={riego.color} />
          <Text style={[estilos.tarjetaTitulo, est.lleno]} accessibilityLiveRegion="polite">
            {riego.texto}
          </Text>
        </View>
        {puedeRegar ? (
          <Pressable accessibilityRole="button" onPress={regar} style={[estilos.boton, est.regar]}>
            <Text style={estilos.botonTexto}>{t('Ya he regado')}</Text>
          </Pressable>
        ) : null}
        {apuntado ? <Boton texto={t('Deshacer')} icono="arrow-undo" color={colores.verde} onPress={deshacer} /> : null}
      </View>

      <Text style={estilos.seccion} accessibilityRole="header" aria-level={2}>
        {t('Qué hay plantado')}
      </Text>
      {plantas.map((p) => (
        <View key={p.siembra.id} style={estilos.tarjeta}>
          <View style={[estilos.fila, { gap: 14 }]}>
            <View style={est.dibujo}>
              <Planta cultivo={p.siembra.cultivo} fase={p.fase} tamano={54} />
            </View>
            <View style={est.lleno}>
              <Text style={estilos.tarjetaTitulo}>{nombreSiembra(p.siembra)}</Text>
              <Text style={est.suave}>{textoEstado(p.estado)}</Text>
              <BarraCrecer avance={p.avance} />
            </View>
          </View>
          {puedeCambiar('cosechas') && p.estado && (p.estado.lista || p.estado.cosechada) ? (
            <Boton
              texto={t('Cosechar')}
              etiqueta={t('Cosechar') + ' ' + nombreSiembra(p.siembra)}
              icono={ICONOS.cosechas}
              color={colores.terracota}
              onPress={() => ir('cosechas', { siembraId: p.siembra.id })}
            />
          ) : null}
        </View>
      ))}
      {plantas.length ? null : <Text style={est.texto}>{t('Ahora no hay nada plantado aquí.')}</Text>}

      {abiertas.length ? (
        <Text style={[estilos.seccion, est.apartado]} accessibilityRole="header" aria-level={2}>
          {t('Plagas sin resolver')}
        </Text>
      ) : null}
      {abiertas.map((p) => (
        <PlagaAbierta
          key={p.id}
          plaga={p}
          onResultado={puedeCambiar('plagas') ? (resultado) => guardar('plagas', { ...p, resultado }) : null}
        />
      ))}

      <View style={est.acciones}>
        {puedeCambiar('siembras') ? (
          <Boton
            texto={t('Sembrar aquí')}
            icono={ICONOS.siembras}
            color={colores.verde}
            onPress={() => ir('siembras', { parcelaId: id })}
          />
        ) : null}
        <Boton
          texto={t('¿Qué le pasa a mi planta?')}
          icono="help-circle-outline"
          color={colores.verde}
          onPress={() => setDiagnostico(true)}
        />
        {puedeCambiar('plagas') ? (
          <Boton
            texto={t('Apuntar una plaga')}
            icono={ICONOS.plagas}
            color={colores.naranja}
            onPress={() => ir('plagas', { parcelaId: id })}
          />
        ) : null}
      </View>
    </Pagina>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    lleno: { flex: 1 },
    lugar: { marginTop: -8, marginBottom: 14 },
    texto: { fontSize: tam(15), color: colores.texto, lineHeight: tam(22) },
    suave: { fontSize: tam(14), color: colores.gris, lineHeight: tam(20) },
    regar: { marginTop: 14 },
    dibujo: { borderRadius: 16, backgroundColor: colores.verdeClaro, padding: 3 },
    boton: { flexDirection: 'row', gap: 8, marginTop: 12 },
    apartado: { marginTop: 18 },
    pregunta: { marginTop: 10, marginBottom: 6 },
    respuestas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    acciones: { marginTop: 8 },
  });
}
