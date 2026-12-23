import { useState } from 'react';
import { FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam } from '../estilos';
import { useDatos } from '../datos';
import Formulario from './Formulario';
import Dibujo from './Dibujo';
import { filtrar } from '../util';
import PanelFiltros, { aplicarFiltros, BotonFiltros, Pastillas, valoresFiltros } from './Filtros';
import { confirmar } from '../confirmar';
import { t } from '../idioma';
import { hacerFilas } from '../grupos';
import { useNotificacion } from './Notificacion';
import { useEscritorio } from '../ancho';
import { loQueFalta, textoVacio } from '../vacios';

const SUELTOS = ['riegos', 'cosechas', 'plagas', 'semillas'];

export default function ListaEditable({
  tipo,
  titulo,
  icono,
  textoNuevo,
  tituloNuevo,
  tituloEditar,
  campos,
  nuevo,
  items,
  renderTitulo,
  renderTexto,
  renderDato,
  avisoBorrar,
  filtros = [],
  resumen,
  accion,
  ayuda,
  validar,
  preparar,
  renderIcono,
  renderPie,
  alCrear,
  abrirNuevo,
  inicial,
  grupo,
  buscarEn,
  celebra,
  renderAccion,
  onIr,
}) {
  const { datos, guardar, borrar, puedeCambiar, copiarFotos, recuperar, huerto } = useDatos();
  const editable = !puedeCambiar || puedeCambiar(tipo);
  const falta = editable && onIr ? loQueFalta(tipo, datos) : null;
  const puedeCrear = editable && !falta;
  const { notificar } = useNotificacion();
  const [partida, setPartida] = useState(abrirNuevo && editable ? inicial : null);
  const [editando, setEditando] = useState(() =>
    abrirNuevo && puedeCrear ? { ...nuevo(valoresFiltros(filtros, {})), ...(partida && partida.valores) } : null,
  );
  const [busqueda, setBusqueda] = useState('');
  const [elegidos, setElegidos] = useState({});
  const [panel, setPanel] = useState(false);
  const { escritorio, columnas } = useEscritorio();
  const usables = filtros.filter((f) => f.opciones.length > 1);
  const valores = valoresFiltros(filtros, elegidos);
  const activos = usables.filter((f) => valores[f.clave] !== 'todas').length;
  const filtrados = aplicarFiltros(items, usables, valores);
  const visibles = filtrar(filtrados, busqueda, (x) =>
    [renderTitulo(x), ...renderTexto(x), buscarEn ? buscarEn(x) : ''].filter(Boolean).join(' '),
  );
  const filas = hacerFilas(visibles, columnas, grupo);
  const verBarra = items.length > 3 || (items.length > 0 && usables.length > 0);

  function cambiar(clave, id) {
    setElegidos({ ...elegidos, [clave]: id });
  }

  function cerrar() {
    setEditando(null);
    setPartida(null);
  }

  function limpiar() {
    const vacios = {};
    usables.forEach((f) => (vacios[f.clave] = 'todas'));
    setElegidos(vacios);
  }

  const botonNuevo = (
    <Pressable
      accessibilityRole="button"
      style={[
        estilos.boton,
        { marginVertical: 16 },
        escritorio && items.length ? { alignSelf: 'flex-end', paddingHorizontal: 28 } : null,
      ]}
      onPress={() => setEditando(nuevo(valores))}
    >
      <View style={[estilos.fila, { gap: 6 }]}>
        <Ionicons name="add" size={20} color={colores.blanco} />
        <Text style={estilos.botonTexto}>{textoNuevo}</Text>
      </View>
    </Pressable>
  );

  function conAccion(item) {
    const boton = renderAccion && editable ? renderAccion(item) : null;
    if (!boton) return tarjeta(item);
    return (
      <View style={[estilos.tarjeta, { flex: 1, paddingHorizontal: 0, paddingVertical: 0 }]}>
        {tarjeta(item, true)}
        <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>{boton}</View>
      </View>
    );
  }

  function tarjeta(item, dentro) {
    const dato = renderDato ? renderDato(item) : null;
    const contenido = (
      <>
        <View style={[estilos.fila, { flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 8, rowGap: 4 }]}>
          <Text style={[estilos.tarjetaTitulo, { flexShrink: 1 }]}>{renderTitulo(item)}</Text>
          {dato ? (
            <View
              style={[
                estilos.fila,
                {
                  gap: 4,
                  flexShrink: 1,
                  backgroundColor: colores.grisClaro,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                },
              ]}
            >
              {dato.icono ? <Ionicons name={dato.icono} size={14} color={dato.color} /> : null}
              <Text style={{ fontSize: tam(12), fontWeight: '700', color: dato.color, flexShrink: 1 }}>
                {dato.texto}
              </Text>
            </View>
          ) : null}
        </View>
        {renderTexto(item)
          .filter(Boolean)
          .map((linea, i) => (
            <Text key={i} style={estilos.tarjetaTexto}>
              {linea}
            </Text>
          ))}
        {renderPie ? renderPie(item) : null}
      </>
    );
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          Platform.OS === 'web'
            ? undefined
            : [renderTitulo(item), dato && dato.texto, ...renderTexto(item)].filter(Boolean).join('. ')
        }
        style={({ hovered, pressed }) => [
          estilos.tarjeta,
          { flex: 1 },
          dentro ? { marginBottom: 0, borderColor: 'transparent', boxShadow: undefined } : null,
          (hovered || pressed) && editable ? { borderColor: colores.verde } : null,
        ]}
        disabled={!editable}
        onPress={() => setEditando(item)}
      >
        <View style={[estilos.fila, { gap: 14, alignItems: 'flex-start' }]}>
          {renderIcono ? (
            renderIcono(item)
          ) : (
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: colores.verdeClaro,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name={(icono || 'leaf') + '-outline'} size={22} color={colores.verde} />
            </View>
          )}
          <View style={{ flex: 1 }}>{contenido}</View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 14 }]}>
        <Text style={[estilos.titulo, { marginBottom: 0 }]} accessibilityRole="header" aria-level={1}>
          {titulo}
        </Text>
        {accion}
      </View>
      {verBarra ? (
        <View style={[estilos.fila, { gap: 8, marginBottom: 10 }]}>
          <View dataSet={{ caja: '' }} style={[estilos.fila, estilos.input, { flex: 1, gap: 8 }]}>
            <Ionicons name="search" size={18} color={colores.gris} />
            <TextInput
              style={{ flex: 1, minWidth: 0, minHeight: 44, fontSize: tam(15), color: colores.texto }}
              value={busqueda}
              onChangeText={setBusqueda}
              accessibilityLabel={t('Buscar')}
              placeholder={t('Buscar')}
              placeholderTextColor={colores.gris}
            />
            {busqueda ? (
              <Pressable
                onPress={() => setBusqueda('')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={t('Borrar búsqueda')}
              >
                <Ionicons name="close-circle" size={18} color={colores.gris} />
              </Pressable>
            ) : null}
          </View>
          {usables.length ? <BotonFiltros cuantos={activos} onPress={() => setPanel(true)} /> : null}
        </View>
      ) : null}
      <Pastillas filtros={usables} valores={valores} onQuitar={(clave) => cambiar(clave, 'todas')} />
      {resumen && visibles.length ? (
        <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 10 }]}>{resumen(visibles)}</Text>
      ) : null}
      <FlatList
        data={filas}
        keyExtractor={(x) => x.id}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 24, paddingBottom: 16 }}>
            <Dibujo tipo={items.length ? 'busqueda' : tipo} />
            <Text style={[estilos.vacio, { marginTop: 14, fontSize: tam(15), lineHeight: tam(22), maxWidth: 420 }]}>
              {t(
                items.length
                  ? 'No hay resultados con estos filtros.'
                  : falta
                    ? falta.texto
                    : editable
                      ? textoVacio(tipo)
                      : 'Todavía no hay nada.',
              )}
            </Text>
            {items.length ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  limpiar();
                  setBusqueda('');
                }}
                style={[estilos.botonSecundario, { marginTop: 16 }]}
              >
                <Text style={estilos.botonSecundarioTexto}>{t('Ver todo')}</Text>
              </Pressable>
            ) : falta ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => onIr(falta.va, true, { despues: tipo, siguiente: inicial })}
                style={[estilos.boton, { marginTop: 16 }]}
              >
                <Text style={estilos.botonTexto}>{t(falta.boton)}</Text>
              </Pressable>
            ) : editable ? (
              botonNuevo
            ) : null}
          </View>
        }
        renderItem={({ item: fila }) =>
          fila.titulo ? (
            <Text
              accessibilityRole="header"
              aria-level={2}
              style={[estilos.tarjetaTitulo, { marginTop: 8, marginBottom: 8 }]}
            >
              {fila.titulo}
            </Text>
          ) : (
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {fila.items.map((x) => (
                <View key={x.id} style={{ flex: 1 }}>
                  {conAccion(x)}
                </View>
              ))}
              {Array.from({ length: columnas - fila.items.length }, (_, i) => (
                <View key={i} style={{ flex: 1 }} />
              ))}
            </View>
          )
        }
      />
      {editable ? (
        items.length ? (
          botonNuevo
        ) : null
      ) : (
        <Text style={[estilos.tarjetaTexto, { marginVertical: 16, textAlign: 'center' }]}>
          {t('Solo quien comparte el huerto puede cambiar esto.')}
        </Text>
      )}
      {panel ? (
        <PanelFiltros
          filtros={usables}
          valores={valores}
          total={visibles.length}
          onCambiar={cambiar}
          onLimpiar={limpiar}
          onCerrar={() => setPanel(false)}
        />
      ) : null}
      {editando ? (
        <Formulario
          titulo={editando.id ? tituloEditar : tituloNuevo || textoNuevo}
          campos={campos}
          ayuda={ayuda}
          validar={validar}
          inicial={editando}
          onCerrar={cerrar}
          onGuardar={(v) => {
            guardar(tipo, preparar ? preparar(v) : v);
            const aviso = !editando.id && alCrear ? alCrear(v, partida) : null;
            if (editando.id || !celebra || aviso) notificar(aviso || t('Guardado'));
            cerrar();
            if (!editando.id && partida && partida.despues && onIr) onIr(partida.despues, true, partida.siguiente);
          }}
          onBorrar={
            editando.id
              ? () =>
                  confirmar(avisoBorrar || t('¿Seguro que quieres borrarlo?'), async () => {
                    const quitado = items.find((x) => x.id === editando.id);
                    const conFotos = Boolean(quitado && quitado.fotos && quitado.fotos.length);
                    const vuelve = SUELTOS.includes(tipo) && quitado && !(huerto && conFotos);
                    setEditando(null);
                    const fotos = vuelve && conFotos ? await copiarFotos(quitado) : [];
                    borrar(tipo, editando.id);
                    notificar(t('Borrado'), vuelve ? () => recuperar(tipo, quitado, fotos) : undefined);
                  })
              : null
          }
        />
      ) : null}
    </View>
  );
}
