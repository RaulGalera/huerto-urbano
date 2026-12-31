import ListaEditable from '../componentes/ListaEditable';
import Planta from '../componentes/Planta';
import BarraCrecer from '../componentes/BarraCrecer';
import MiniFotos from '../componentes/MiniFotos';
import { prepararFotos } from '../fotos';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { Repetir } from './aparte';
import { temporadaDestino, temporadaNueva, temporadasOrigen } from '../repetir';
import { hoy, nuevoId, useDatos } from '../datos';
import { delGrupo } from '../indice';
import { temporadaPara } from '../temporadas';
import {
  leerFecha,
  nombrePor,
  nombreSiembra,
  numero,
  ordenarPorFecha,
  temporadaActual,
  verFecha,
  verKilos,
} from '../util';
import {
  claveComun,
  cultivosDe,
  estadoSiembra,
  fechaCosecha,
  infoCultivo,
  tiempoPropio,
  tiemposPropios,
} from '../cultivos';
import { zonaDe } from '../clima';
import { consejosSiembra } from '../consejos';
import { dondeSembrar, textoMotivos } from '../dondeSembrar';
import { crecimiento } from '../crecimiento';
import { colores, esSencillo, estilos, nivel } from '../estilos';
import { idioma, t } from '../idioma';
import { sugerirCultivos } from '../sugerencias';
import { sugerirVariedades } from '../variedades';
import { gastar, sobresPara, sobreUnico } from '../semillas';
import { vivasDeAntes } from '../vivas';

const AHORA = 'ahora';

export default function Siembras({ abrirNuevo, inicial, onIr }) {
  const { datos, guardar, puedeCambiar, subirFoto, quitarFoto, huerto } = useDatos();
  const [repetir, setRepetir] = useState(false);
  const tiempos = tiemposPropios(datos);
  const actual = temporadaActual(datos.temporadas, hoy());
  const temporadas = ordenarPorFecha(datos.temporadas, 'inicio');
  const deAntes = actual ? vivasDeAntes(datos, hoy()).map((s) => s.id) : [];
  const temporadaSola = !actual && (!puedeCambiar || puedeCambiar('temporadas'));

  const semillas = !puedeCambiar || puedeCambiar('semillas') ? datos.semillas : [];

  function delSobre(semillaId) {
    return { semillaId, origen: semillaId ? 'semilla' : '' };
  }

  function pistaOrigen(v) {
    const fecha = leerFecha(v.fecha);
    if (!v.origen || !fecha) return t('La semilla tarda más. Si lo dices, la fecha de cosecha sale mejor.');
    return t('Cosecha estimada:') + ' ' + verFecha(fechaCosecha({ ...v, fecha }, tiempos));
  }

  const campos = [
    {
      clave: 'cultivo',
      etiqueta: t('Cultivo'),
      tipo: 'texto',
      obligatorio: true,
      ejemplo: t('Ej: Tomate'),
      arrastra: (cultivo, v) => delSobre(sobreUnico(semillas, { ...v, cultivo }, hoy())),
      sugerencias: (texto) =>
        sugerirCultivos(texto, Number(hoy().slice(5, 7)), idioma(), zonaDe(datos.ajustes), datos.siembras),
    },
    {
      clave: 'variedad',
      extra: true,
      etiqueta: t('Variedad'),
      tipo: 'texto',
      ejemplo: t('Ej: Raf. Si no la sabes, déjalo vacío'),
      arrastra: (variedad, v) => delSobre(sobreUnico(semillas, { ...v, variedad }, hoy())),
      sugerencias: (_, valores) => sugerirVariedades(datos.siembras, valores.cultivo, datos.semillas),
    },
    {
      clave: 'parcelaId',
      etiqueta: t('Parcela'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: datos.parcelas.map((p) => ({ valor: p.id, texto: p.nombre })),
      recomendadas: (v) => ({ titulo: t('Dónde le va mejor:'), opciones: v.id || esSencillo() ? [] : parcelasPara(v) }),
    },
    {
      clave: 'temporadaId',
      etiqueta: t('Temporada'),
      tipo: 'desplegable',
      obligatorio: true,
      opciones: temporadas.map((x) => ({ valor: x.id, texto: x.nombre })),
      raro: Boolean(actual),
      defecto: actual ? actual.id : undefined,
      visible: (v) => !temporadaSola || Boolean(v.temporadaId),
    },
    { clave: 'fecha', etiqueta: t('Fecha de siembra'), tipo: 'fecha', obligatorio: true, ayudaAqui: true },
    {
      clave: 'origen',
      extra: true,
      etiqueta: t('¿Qué has puesto?'),
      tipo: 'chips',
      opciones: [
        { valor: 'semilla', texto: t('Semilla') },
        { valor: 'plantel', texto: t('Plantel (planta pequeña)') },
      ],
      visible: (v) => Boolean((infoCultivo(v.cultivo || '') || {}).semillero),
      pista: pistaOrigen,
    },
    { clave: 'cantidad', etiqueta: t('Plantas o semillas'), tipo: 'numero', extra: true },
    {
      clave: 'semillaId',
      extra: true,
      etiqueta: t('¿De qué semillas tuyas?'),
      tipo: 'desplegable',
      arrastra: (id) => (id ? { origen: 'semilla' } : {}),
      visible: (v) => !v.id && sobresPara(semillas, v, hoy()).length > 0,
      opciones: (v) => [
        { valor: '', texto: t('De ninguna') },
        ...sobresPara(semillas, v, hoy()).map((s) => ({
          valor: s.id,
          texto: nombreSiembra(s) + ' (' + t('quedan') + ' ' + numero(s.cantidad, 0) + ')',
        })),
      ],
      pista: (v) =>
        sobresPara(semillas, v, hoy()).some((s) => s.id === v.semillaId)
          ? t('Se descuentan las que siembres, si pones cuántas.')
          : '',
    },
    {
      clave: 'fotos',
      extra: true,
      etiqueta: t('Fotos de la siembra'),
      tipo: 'fotos',
      soloVer: Boolean(huerto),
      visible: (v) => !huerto || Boolean(v.fotos && v.fotos.length),
    },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo', extra: true },
  ];

  const filtros = [
    {
      clave: 'temporada',
      titulo: t('Temporada'),
      opciones: [
        ...(deAntes.length ? [{ id: AHORA, texto: t('Ahora en el huerto') }] : []),
        ...temporadas.map((x) => ({ id: x.id, texto: x.nombre })),
      ],
      defecto: actual ? (deAntes.length ? AHORA : actual.id) : 'todas',
      aplica: (s, id) => (id === AHORA ? s.temporadaId === actual.id || deAntes.includes(s.id) : s.temporadaId === id),
    },
    {
      clave: 'parcela',
      titulo: t('Parcela'),
      opciones: datos.parcelas.map((p) => ({ id: p.id, texto: p.nombre })),
      aplica: (s, id) => s.parcelaId === id,
    },
    {
      clave: 'verdura',
      titulo: t('Verdura'),
      opciones: cultivosDe(datos.siembras),
      aplica: (s, id) => claveComun(s.cultivo) === id,
    },
  ];

  function parcelasPara(v) {
    return dondeSembrar(datos, v).map((x) => ({
      valor: x.id,
      texto: x.nombre,
      motivo: textoMotivos(x.motivos),
      mal: x.puntos < 0,
    }));
  }

  function estimacion(s) {
    const e = estadoSiembra(s, datos.cosechas, hoy(), tiempos);
    if (!e) return null;
    if (e.lista) return { texto: t('Lista para cosechar'), ...nivel('bien') };
    if (e.faltan > 0 && !e.cosechada)
      return {
        texto: t('Cosecha en') + ' ' + e.faltan + ' ' + t(e.faltan === 1 ? 'día' : 'días'),
        ...nivel('aviso'),
      };
    return null;
  }

  function cosechaEstimada(s) {
    const e = estadoSiembra(s, datos.cosechas, hoy(), tiempos);
    return e ? t('Cosecha estimada:') + ' ' + verFecha(e.fecha) : t('Cultivo sin fecha de cosecha conocida');
  }

  function textoTiempo(s) {
    const propio = tiempoPropio(s, tiempos);
    if (!propio || delGrupo(datos.cosechas, 'siembraId', s.id).length) return '';
    return t('Fecha ajustada a tu huerto: aquí tarda unos') + ' ' + propio.dias + ' ' + t('días') + '.';
  }

  function cosechado(id) {
    const lista = delGrupo(datos.cosechas, 'siembraId', id);
    if (!lista.length) return '';
    const kilos = lista.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
    return lista.length + ' ' + t(lista.length === 1 ? 'cosecha' : 'cosechas') + ' - ' + verKilos(kilos);
  }

  function conSobre(partida) {
    if (!partida || !partida.valores) return partida;
    const semillaId = partida.semillaId || sobreUnico(semillas, partida.valores, hoy());
    const origen = partida.valores.origen || (semillaId ? 'semilla' : '');
    return { ...partida, valores: { ...partida.valores, semillaId, origen } };
  }

  function conTemporada({ semillaId, ...v }) {
    if (v.temporadaId) return v;
    const suya = temporadaActual(datos.temporadas, v.fecha);
    if (suya) return { ...v, temporadaId: suya.id };
    const nueva = { id: nuevoId(), ...temporadaPara(datos.temporadas, v.fecha) };
    guardar('temporadas', nueva);
    return { ...v, temporadaId: nueva.id };
  }

  function gastarSemillas(siembra) {
    const sobre = sobresPara(semillas, siembra, hoy()).find((x) => x.id === siembra.semillaId);
    const gastado = sobre ? gastar(sobre, siembra) : null;
    if (!gastado) return null;
    guardar('semillas', gastado);
    return t('Guardado. Semillas que te quedan:') + ' ' + numero(gastado.cantidad, 0);
  }

  const destino = temporadaDestino(datos, hoy()) || (temporadaSola ? temporadaNueva(datos, hoy()) : null);
  const puedeRepetir = (!puedeCambiar || puedeCambiar('siembras')) && temporadasOrigen(datos, destino).length > 0;

  return (
    <>
      <ListaEditable
        accion={
          puedeRepetir ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('Repetir siembras de otra temporada')}
              onPress={() => setRepetir(true)}
              style={[estilos.botonSecundario, estilos.fila, { gap: 6, minHeight: 44, paddingHorizontal: 14 }]}
            >
              <Ionicons name="repeat-outline" size={18} color={colores.verde} />
              <Text style={estilos.botonSecundarioTexto}>{t('Repetir')}</Text>
            </Pressable>
          ) : null
        }
        abrirNuevo={abrirNuevo}
        inicial={conSobre(inicial)}
        onIr={onIr}
        alCrear={gastarSemillas}
        renderIcono={(s) => (
          <View style={{ borderRadius: 16, backgroundColor: colores.verdeClaro, padding: 3 }}>
            <Planta cultivo={s.cultivo} fase={crecimiento(s, datos.cosechas, hoy(), tiempos).fase} tamano={54} />
          </View>
        )}
        renderPie={(s) => (
          <>
            <BarraCrecer avance={crecimiento(s, datos.cosechas, hoy(), tiempos).avance} />
            <MiniFotos fotos={s.fotos} />
          </>
        )}
        temporadaSola={temporadaSola}
        preparar={(v) =>
          huerto
            ? conTemporada(v)
            : prepararFotos(
                conTemporada(v),
                datos.siembras.find((x) => x.id === v.id),
                { subirFoto, quitarFoto },
              )
        }
        tipo="siembras"
        icono="leaf"
        titulo={t('Siembras')}
        textoNuevo={t('Nueva siembra')}
        tituloEditar={t('Editar siembra')}
        campos={campos}
        ayuda={(v) => consejosSiembra(datos, v)}
        filtros={filtros}
        resumen={(lista) => lista.length + ' ' + t(lista.length === 1 ? 'siembra' : 'siembras')}
        nuevo={(f) => ({
          cultivo: '',
          variedad: '',
          parcelaId: f.parcela !== 'todas' ? f.parcela : datos.parcelas.length === 1 ? datos.parcelas[0].id : undefined,
          temporadaId: !['todas', AHORA].includes(f.temporada) ? f.temporada : actual ? actual.id : undefined,
          fecha: hoy(),
          cantidad: '',
          notas: '',
        })}
        items={ordenarPorFecha(datos.siembras)}
        renderTitulo={nombreSiembra}
        renderTexto={(s) => [
          [
            nombrePor(datos.parcelas, s.parcelaId),
            verFecha(s.fecha),
            s.cantidad ? s.cantidad + ' ' + t(Number(s.cantidad) === 1 ? 'planta' : 'plantas') : '',
          ]
            .filter(Boolean)
            .join(' - '),
          cosechado(s.id) || cosechaEstimada(s),
          textoTiempo(s),
        ]}
        renderDato={estimacion}
        avisoBorrar={t('Se borrarán también sus cosechas. ¿Continuar?')}
      />
      {repetir && puedeRepetir ? <Repetir onCerrar={() => setRepetir(false)} /> : null}
    </>
  );
}
