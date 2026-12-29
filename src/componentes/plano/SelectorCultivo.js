import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../Icono';
import Buscador from '../Buscador';
import { zonaDe } from '../../clima';
import { claveCultivoCatalogo } from '../../consejos';
import { cultivos, paraSembrar } from '../../cultivos';
import { hoy } from '../../datos';
import { colores, estiloChip, estilos, tam, porTema } from '../../estilos';
import { t } from '../../idioma';
import { cultivosDeParcela, posicion, sugerencias } from '../../plano';
import { filtrar, mayuscula } from '../../util';

function Opciones({ titulo, claves, nombre, marca: marcaDe = () => '', onElegir }) {
  const est = crearEstilos();
  if (!claves.length) return null;
  return (
    <>
      <Text style={est.subtitulo}>{titulo}</Text>
      <View style={est.chips}>
        {claves.map((k) => {
          const e = estiloChip(false);
          const marca = marcaDe(k);
          const borde = marca === 'mal' ? colores.rojo : marca === 'bien' ? colores.verde : e.caja.borderColor;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={
                nombre(k) +
                (marca === 'bien' ? '. ' + t('Buena compañía') : marca === 'mal' ? '. ' + t('Se lleva mal aquí') : '')
              }
              onPress={() => onElegir(k)}
              style={[e.caja, estilos.fila, { gap: 6, minHeight: 44, borderColor: borde }]}
            >
              {marca === 'mal' ? <Ionicons name="warning" size={14} color={colores.rojo} /> : null}
              {marca === 'bien' ? <Ionicons name="heart" size={14} color={colores.verde} /> : null}
              <Text style={e.texto}>{mayuscula(nombre(k))}</Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

export default function SelectorCultivo({ datos, parcela, temporada, plano, casilla, nombre, onElegir }) {
  const est = crearEstilos();
  const [busqueda, setBusqueda] = useState('');
  const [todos, setTodos] = useState(false);
  const sug = sugerencias(plano, casilla);
  const porNombre = (a, b) => nombre(a).localeCompare(nombre(b));
  const sembrados = cultivosDeParcela(datos, parcela.id, temporada, claveCultivoCatalogo);
  const catalogo = Object.keys(cultivos).sort(porNombre);
  const encontrados = busqueda.trim() ? filtrar(catalogo, busqueda, nombre) : null;
  const deEpoca = paraSembrar(Number(hoy().slice(5, 7)), zonaDe(datos.ajustes)).sort(porNombre);
  const otros = (todos ? catalogo : deEpoca).filter(
    (k) => !sug.buenas.includes(k) && !sug.malas.includes(k) && !sembrados.includes(k),
  );
  const pos = posicion(plano, casilla);
  const puesto = plano.celdas[casilla];

  return (
    <View style={estilos.tarjeta}>
      <Text style={[estilos.tarjetaTitulo, { fontSize: tam(16) }]} accessibilityRole="header">
        {t('Fila') + ' ' + pos.fila + ', ' + t('columna') + ' ' + pos.columna}
        {puesto ? ': ' + nombre(puesto) : ''}
      </Text>
      {puesto ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onElegir('')}
          style={[estilos.fila, { gap: 6, marginTop: 8, minHeight: 44, alignSelf: 'flex-start' }]}
        >
          <Ionicons name="trash-outline" size={18} color={colores.rojo} />
          <Text style={est.textoMal}>{t('Vaciar casilla')}</Text>
        </Pressable>
      ) : null}
      <Buscador
        valor={busqueda}
        onCambiar={setBusqueda}
        texto={t('Buscar un cultivo')}
        style={{ marginTop: 10, marginBottom: 4 }}
      />
      {encontrados ? (
        <>
          <Opciones
            titulo={t('Cultivos que coinciden')}
            claves={encontrados}
            nombre={nombre}
            marca={(k) => (sug.malas.includes(k) ? 'mal' : sug.buenas.includes(k) ? 'bien' : '')}
            onElegir={onElegir}
          />
          {encontrados.length ? null : (
            <Text style={estilos.tarjetaTexto}>{t('No está en la guía con ese nombre.')}</Text>
          )}
        </>
      ) : (
        <>
          <Opciones
            titulo={t('Lo que has sembrado aquí')}
            claves={sembrados}
            nombre={nombre}
            marca={(k) => (sug.malas.includes(k) ? 'mal' : '')}
            onElegir={onElegir}
          />
          <Opciones
            titulo={t('Buenas para esta casilla')}
            claves={sug.buenas.filter((k) => !sembrados.includes(k))}
            nombre={nombre}
            marca={() => 'bien'}
            onElegir={onElegir}
          />
          <Opciones
            titulo={t(todos ? 'Otros cultivos' : 'Para sembrar este mes')}
            claves={otros}
            nombre={nombre}
            onElegir={onElegir}
          />
          {todos ? (
            <Opciones
              titulo={t('Mejor no ponerlos aquí')}
              claves={sug.malas.filter((k) => !sembrados.includes(k))}
              nombre={nombre}
              marca={() => 'mal'}
              onElegir={onElegir}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setTodos(true)}
              style={[estilos.botonSecundario, { marginTop: 14 }]}
            >
              <Text style={estilos.botonSecundarioTexto}>{t('Ver todos los cultivos')}</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    subtitulo: { fontSize: tam(14), fontWeight: '700', color: colores.texto, marginTop: 10, marginBottom: 6 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    textoMal: { color: colores.rojo, fontSize: tam(14), fontWeight: '600' },
  }),
);
