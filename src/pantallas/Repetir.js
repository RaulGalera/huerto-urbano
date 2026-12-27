import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Pagina from '../componentes/Pagina';
import Casilla from '../componentes/Casilla';
import Chips from '../componentes/Chips';
import IconoCultivo from '../componentes/IconoCultivo';
import { useNotificacion } from '../componentes/Notificacion';
import { colores, estilos, tam } from '../estilos';
import { hoy, nuevoId, useDatos } from '../datos';
import { nombrePor, nombreSiembra, verFecha } from '../util';
import { marcadasAlAbrir, NUEVA, propuestas, temporadaDestino, temporadaNueva, temporadasOrigen } from '../repetir';
import { t } from '../idioma';

const AVISOS = {
  repetida: 'Ya la tienes en esta temporada.',
  epoca: 'Fuera de época en esa fecha.',
  familia: 'Aquí ya hubo plantas de su familia hace poco.',
};

export default function Repetir({ onCerrar }) {
  const { datos, guardar, borrar } = useDatos();
  const { notificar } = useNotificacion();
  const destino = temporadaDestino(datos, hoy()) || temporadaNueva(datos, hoy());
  const origenes = temporadasOrigen(datos, destino);
  const [origenId, setOrigenId] = useState(origenes[0].id);
  const [rotar, setRotar] = useState(datos.parcelas.length > 1);
  const [cambios, setCambios] = useState({});
  const origen = origenes.find((x) => x.id === origenId) || origenes[0];
  const lista = propuestas(datos, { origen, destino, hoy: hoy(), rotar });
  const deInicio = marcadasAlAbrir(lista);
  const marcada = (x) => (cambios[x.clave] === undefined ? deInicio.includes(x.clave) : cambios[x.clave]);
  const elegidas = lista.filter(marcada);
  const recomendadasAntes = [...lista].sort((a, b) => deInicio.includes(b.clave) - deInicio.includes(a.clave));

  function sembrar() {
    const creada = destino.id === NUEVA ? { ...destino, id: nuevoId() } : null;
    if (creada) guardar('temporadas', creada);
    const nuevas = elegidas.map((x) => ({
      ...x.siembra,
      id: nuevoId(),
      temporadaId: creada ? creada.id : destino.id,
    }));
    nuevas.forEach((s) => guardar('siembras', s));
    notificar(nuevas.length + ' ' + t(nuevas.length === 1 ? 'siembra apuntada' : 'siembras apuntadas'), () => {
      nuevas.forEach((s) => borrar('siembras', s.id));
      if (creada) borrar('temporadas', creada.id);
    });
    onCerrar();
  }

  const boton = (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !elegidas.length }}
      disabled={!elegidas.length}
      onPress={sembrar}
      style={[estilos.boton, elegidas.length ? null : { opacity: 0.5 }]}
    >
      <Text style={estilos.botonTexto}>
        {t('Apuntar')} {elegidas.length} {t(elegidas.length === 1 ? 'siembra' : 'siembras')}
      </Text>
    </Pressable>
  );

  return (
    <Pagina titulo={t('Repetir siembras')} onCerrar={onCerrar} pie={boton}>
      <Text style={[estilos.tarjetaTexto, { fontSize: tam(15), lineHeight: tam(22), marginBottom: 14 }]}>
        {t('Marca lo que quieres volver a sembrar en')} {destino.nombre}.{' '}
        {t('Se apunta con la misma cantidad y en el mismo día del año. Luego puedes cambiarlo.')}
      </Text>
      {origenes.length > 1 ? (
        <Chips
          opciones={origenes.map((x) => ({ id: x.id, texto: x.nombre }))}
          valor={origenId}
          onCambiar={(id) => {
            setOrigenId(id);
            setCambios({});
          }}
        />
      ) : (
        <Text style={[estilos.etiqueta, { marginBottom: 8 }]}>{origen.nombre}</Text>
      )}
      {datos.parcelas.length > 1 ? (
        <Casilla
          marcada={rotar}
          onCambiar={setRotar}
          texto={t('Cambiar de parcela cuando haga falta para no cansar la tierra')}
        />
      ) : null}
      {recomendadasAntes.map((x) => {
        const parcela = nombrePor(datos.parcelas, x.siembra.parcelaId);
        const cambia = x.siembra.parcelaId !== x.antes;
        return (
          <View
            key={x.clave}
            style={[
              estilos.tarjeta,
              estilos.fila,
              { gap: 12, marginTop: 8, marginBottom: 0, alignItems: 'flex-start' },
            ]}
          >
            <IconoCultivo cultivo={x.siembra.cultivo} tamano={40} />
            <View style={{ flex: 1 }}>
              <Casilla
                marcada={marcada(x)}
                onCambiar={(v) => setCambios({ ...cambios, [x.clave]: v })}
                texto={nombreSiembra(x.siembra) + ', ' + parcela + ', ' + verFecha(x.siembra.fecha)}
              />
              {cambia ? (
                <Text style={[estilos.tarjetaTexto, { marginTop: 0 }]}>
                  {t('Antes estaba en')} {nombrePor(datos.parcelas, x.antes)}.
                </Text>
              ) : null}
              {x.avisos.map((a) => (
                <Text key={a} style={[estilos.tarjetaTexto, { marginTop: 2, color: colores.rojo }]}>
                  {t(AVISOS[a])}
                </Text>
              ))}
            </View>
          </View>
        );
      })}
    </Pagina>
  );
}
