import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Casilla from '../componentes/Casilla';
import Chips from '../componentes/Chips';
import { Ionicons } from '../componentes/Icono';
import Pagina from '../componentes/Pagina';
import { hoy, useDatos } from '../datos';
import { colores, estilos, tam } from '../estilos';
import { idioma, t } from '../idioma';
import { antecedentes, textoAntecedentes } from '../memoriaPlagas';
import { buscarProblemas, sintomasDe, ZONAS } from '../problemas';
import { cultivosDe, nombrePor, nombreSiembra, ordenarPorFecha, temporadaActual } from '../util';

const OTRA = 'otra';
const MAX_SUELTAS = 12;
const CLASES = { plaga: 'Plaga', enfermedad: 'Enfermedad', cuidado: 'Cuidados' };

function opcionesDe(datos, parcelaId) {
  const actual = temporadaActual(datos.temporadas, hoy());
  const siembras = ordenarPorFecha(
    datos.siembras.filter((s) => (!actual || s.temporadaId === actual.id) && (!parcelaId || s.parcelaId === parcelaId)),
  );
  if (siembras.length > MAX_SUELTAS)
    return [...cultivosDe(siembras).map((c) => ({ ...c, cultivo: c.texto })), { id: OTRA, texto: t('Otra planta') }];
  const veces = {};
  siembras.forEach((s) => (veces[nombreSiembra(s)] = (veces[nombreSiembra(s)] || 0) + 1));
  return [
    ...siembras.map((s) => ({
      id: s.id,
      cultivo: s.cultivo,
      siembra: s,
      texto:
        nombreSiembra(s) + (veces[nombreSiembra(s)] > 1 ? ' (' + nombrePor(datos.parcelas, s.parcelaId) + ')' : ''),
    })),
    { id: OTRA, texto: t('Otra planta') },
  ];
}

function Paso({ titulo, texto }) {
  const est = crearEstilos();
  return (
    <Text style={est.paso}>
      <Text style={est.fuerte}>{titulo} </Text>
      {texto}
    </Text>
  );
}

function Resultado({ p, previo, marcados, onApuntar }) {
  const est = crearEstilos();
  const x = p[idioma()] || p.es;
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
        {x.nombre}
      </Text>
      <Text style={est.encaje}>
        {t(CLASES[p.clase])} - {t('coincide en')} {p.aciertos} {t('de')} {marcados}
      </Text>
      {previo.veces ? <Text style={[est.encaje, est.fuerte]}>{textoAntecedentes(previo)}</Text> : null}
      <Paso titulo={t('Compruébalo:')} texto={x.mira} />
      <Paso titulo={t('Qué hacer:')} texto={x.hacer} />
      <Paso titulo={t('Para que no vuelva:')} texto={x.evitar} />
      {onApuntar && p.clase !== 'cuidado' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Apuntarlo') + ': ' + x.nombre}
          onPress={() => onApuntar(p, x)}
          style={[estilos.botonSecundario, est.boton]}
        >
          <Text style={estilos.botonSecundarioTexto}>{t('Apuntarlo')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function Diagnostico({ parcelaId, onCerrar, onApuntar }) {
  const est = crearEstilos();
  const { datos } = useDatos();
  const opciones = opcionesDe(datos, parcelaId);
  const [planta, setPlanta] = useState(opciones[0].id);
  const [marcados, setMarcados] = useState([]);
  const [verResultados, setVerResultados] = useState(false);
  const refScroll = useRef(null);
  const { siembra, cultivo = null } = opciones.find((x) => x.id === planta) || {};
  const sintomas = sintomasDe(cultivo);
  const lengua = idioma();
  const encontrados = buscarProblemas(cultivo, marcados);

  function cambiarVista(resultados) {
    setVerResultados(resultados);
    if (refScroll.current && refScroll.current.scrollTo) refScroll.current.scrollTo({ y: 0, animated: false });
  }

  function elegir(id) {
    setPlanta(id);
    setMarcados([]);
  }

  function apuntar(p, x) {
    onApuntar({
      clase: p.clase,
      problema: x.nombre,
      tratamiento: antecedentes(datos, p.id).funciono[0] || x.tratamiento,
      ...(parcelaId ? { parcelaId } : {}),
      ...(siembra ? { siembraId: siembra.id, parcelaId: siembra.parcelaId } : {}),
    });
  }

  if (verResultados)
    return (
      <Pagina titulo={t('Puede ser')} onCerrar={() => cambiarVista(false)} refScroll={refScroll}>
        {encontrados.map((p) => (
          <Resultado
            key={p.id}
            p={p}
            previo={antecedentes(datos, p.id)}
            marcados={marcados.length}
            onApuntar={onApuntar && datos.parcelas.length ? apuntar : null}
          />
        ))}
        <View style={[estilos.fila, est.aviso]}>
          <Ionicons name="information-circle-outline" size={20} color={colores.gris} />
          <Text style={est.avisoTexto}>
            {t(
              'Es una orientación, no un diagnóstico seguro. Si compras un producto, que sea para huerto, y respeta la dosis y los días de espera antes de cosechar.',
            )}
          </Text>
        </View>
      </Pagina>
    );

  const falta = !marcados.length;
  return (
    <Pagina
      titulo={t('¿Qué le pasa a mi planta?')}
      onCerrar={onCerrar}
      refScroll={refScroll}
      pie={
        <Pressable
          accessibilityRole="button"
          disabled={falta}
          aria-disabled={falta}
          onPress={() => cambiarVista(true)}
          style={falta ? estilos.botonSecundario : estilos.boton}
        >
          <Text style={falta ? estilos.botonSecundarioTexto : estilos.botonTexto}>
            {t(falta ? 'Marca al menos una cosa' : 'Ver qué puede ser')}
          </Text>
        </Pressable>
      }
    >
      <Text style={est.intro}>{t('Elige la planta y marca lo que ves. Te decimos qué puede ser y qué hacer.')}</Text>
      {opciones.length > 1 ? <Chips opciones={opciones} valor={planta} onCambiar={elegir} /> : null}
      {ZONAS.map((z) => {
        const deZona = sintomas.filter((s) => s.zona === z.id);
        return deZona.length ? (
          <View key={z.id} style={est.zona}>
            <Text style={est.titulo} accessibilityRole="header" aria-level={2}>
              {t(z.texto)}
            </Text>
            {deZona.map((s) => (
              <Casilla
                key={s.id}
                marcada={marcados.includes(s.id)}
                texto={s[lengua] || s.es}
                onCambiar={(si) => setMarcados(si ? [...marcados, s.id] : marcados.filter((id) => id !== s.id))}
              />
            ))}
          </View>
        ) : null;
      })}
    </Pagina>
  );
}

function crearEstilos() {
  return StyleSheet.create({
    intro: { fontSize: tam(15), color: colores.texto, lineHeight: tam(22), marginBottom: 12 },
    zona: { marginBottom: 12 },
    titulo: { fontSize: tam(17), fontWeight: '700', color: colores.texto, marginTop: 6, marginBottom: 6 },
    encaje: { fontSize: tam(13), fontWeight: '600', color: colores.verde, marginTop: 4 },
    paso: { fontSize: tam(15), color: colores.texto, lineHeight: tam(22), marginTop: 8 },
    fuerte: { fontWeight: '700' },
    boton: { marginTop: 14 },
    aviso: { gap: 8, alignItems: 'flex-start', marginTop: 4 },
    avisoTexto: { flex: 1, fontSize: tam(13), color: colores.gris, lineHeight: tam(19) },
  });
}
