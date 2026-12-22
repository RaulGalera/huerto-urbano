import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import { colores, estilos } from '../../estilos';
import { useDatos } from '../../datos';
import { buscarCiudad, CIUDAD_POR_DEFECTO } from '../../tiempo';
import { AVISO_CODIGO, pareceCodigo } from '../../seguro';
import { ubicacionActual } from '../../ubicacion';
import { textoZona, ZONAS, zonaDe } from '../../clima';
import { fechaCorta } from '../../util';
import Chips from '../../componentes/Chips';
import { t } from '../../idioma';
import { crearEstilos } from './estilos';

const CORTO = { fria: 'Frío', templada: 'Templado', calida: 'Cálido' };

export default function TarjetaUbicacion() {
  const { datos, guardarAjustes } = useDatos();
  const ciudad = (datos.ajustes && datos.ajustes.ciudad) || null;
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [aviso, setAviso] = useState('');
  const zona = zonaDe(datos.ajustes);
  const automatica = zona.origen !== 'manual';
  const e = crearEstilos();

  async function usarGps() {
    setAviso(t('Buscando tu ubicación...'));
    try {
      const u = await ubicacionActual();
      guardarAjustes({ ciudad: u });
      setResultados([]);
      setAviso(t('Ubicación guardada:') + ' ' + u.nombre);
    } catch {
      setAviso(t('No se pudo usar el GPS. Revisa el permiso de ubicación.'));
    }
  }

  async function buscar() {
    if (busqueda.trim().length < 2) return;
    if (pareceCodigo(busqueda)) {
      setAviso(t('Ubicación del huerto') + ' ' + t(AVISO_CODIGO));
      return;
    }
    setAviso(t('Buscando...'));
    try {
      const lista = await buscarCiudad(busqueda);
      setResultados(lista);
      setAviso(lista.length ? '' : t('No se ha encontrado esa ciudad'));
    } catch {
      setAviso(t('No se pudo buscar. Revisa la conexión.'));
    }
  }

  function elegir(c) {
    guardarAjustes({ ciudad: { nombre: c.nombre, latitud: c.latitud, longitud: c.longitud } });
    setResultados([]);
    setBusqueda('');
    setAviso(t('Ubicación guardada:') + ' ' + c.nombre);
  }

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
        {t('Ubicación del huerto')}
      </Text>
      <Text style={estilos.tarjetaTexto}>
        {t('Se usa para el tiempo y la lluvia. Ahora:')}{' '}
        {ciudad ? ciudad.nombre + (ciudad.gps ? ' (GPS)' : '') : CIUDAD_POR_DEFECTO.nombre + ' ' + t('(por defecto)')}
      </Text>
      <View style={e.buscador}>
        <TextInput
          style={e.campoBuscar}
          value={busqueda}
          onChangeText={setBusqueda}
          onSubmitEditing={buscar}
          accessibilityLabel={t('Ubicación del huerto')}
          placeholder={t('Ej: Valencia')}
          placeholderTextColor={colores.gris}
        />
        <Pressable style={e.botonBuscar} onPress={buscar} accessibilityRole="button" accessibilityLabel={t('Buscar')}>
          <Ionicons name="search" size={20} color={colores.blanco} />
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" style={e.botonConIcono} onPress={usarGps}>
        <Ionicons name="navigate-outline" size={18} color={colores.verde} />
        <Text style={estilos.botonSecundarioTexto}>{t('Usar mi ubicación (GPS)')}</Text>
      </Pressable>
      {aviso ? (
        <Text role="status" aria-live="polite" style={[estilos.tarjetaTexto, e.aviso]}>
          {aviso}
        </Text>
      ) : null}
      {resultados.map((c) => (
        <Pressable
          accessibilityRole="button"
          key={c.latitud + ',' + c.longitud}
          style={e.resultado}
          onPress={() => elegir(c)}
        >
          <Ionicons name="location-outline" size={18} color={colores.verde} />
          <Text style={e.resultadoTexto}>
            {c.nombre} <Text style={e.resultadoDetalle}>{c.detalle}</Text>
          </Text>
        </Pressable>
      ))}
      <Text style={e.etiquetaSeparada}>{t('Clima del huerto')}</Text>
      <Chips
        opciones={[{ id: 'auto', texto: t('Automático') }, ...ZONAS.map((z) => ({ id: z, texto: t(CORTO[z]) }))]}
        valor={automatica ? 'auto' : zona.zona}
        onCambiar={(z) => guardarAjustes({ zona: z === 'auto' ? null : z })}
        abajo={0}
      />
      <Text style={[estilos.tarjetaTexto, e.aviso]}>
        {t('Sirve para ajustar las fechas de siembra. Ahora:')} {t(textoZona(zona.zona)).toLowerCase()}
        {zona.origen === 'defecto' ? ' ' + t('(por defecto)') : ''}.
        {zona.ultima ? ' ' + t('Suele helar hasta el') + ' ' + fechaCorta('2024-' + zona.ultima) + '.' : ''}
      </Text>
    </View>
  );
}
