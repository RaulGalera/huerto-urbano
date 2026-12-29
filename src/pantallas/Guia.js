import { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import Pagina from '../componentes/Pagina';
import { colores, estilos, tam } from '../estilos';
import { basicos, fichasGuia } from '../guia';
import { filtrar, fechaCorta, mayuscula } from '../util';
import { epocaSiembra, textoZona, zonaDe } from '../clima';
import { cuandoMeses } from '../consejos';
import { textoConservar } from '../conservar';
import { hoy, useDatos } from '../datos';
import { usePorPartes } from '../porPartes';
import { idioma, t } from '../idioma';
import IconoCultivo from '../componentes/IconoCultivo';
import Buscador from '../componentes/Buscador';
import Chips from '../componentes/Chips';

const DIFICULTAD = {
  facil: { texto: 'Fácil', hojas: 1 },
  media: { texto: 'Media', hojas: 2 },
  dificil: { texto: 'Difícil', hojas: 3 },
};

const AGUA = { alta: 'Mucha agua', media: 'Agua normal', baja: 'Poca agua' };

function Dato({ icono, texto }) {
  return (
    <View style={[estilos.fila, { gap: 8, marginTop: 6, alignItems: 'flex-start' }]}>
      <Ionicons name={icono} size={16} color={colores.verde} style={{ marginTop: 2 }} />
      <Text style={{ flex: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) }}>{texto}</Text>
    </View>
  );
}

function Ficha({ f, epoca }) {
  const d = DIFICULTAD[f.dificultad];
  const conservar = textoConservar(f.clave);
  return (
    <View style={estilos.tarjeta}>
      <View style={[estilos.fila, { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }]}>
        <IconoCultivo cultivo={f.clave} tamano={48} />
        <Text
          style={[estilos.tarjetaTitulo, { flexGrow: 1, flexShrink: 1, flexBasis: tam(100), fontSize: tam(17) }]}
          accessibilityRole="header"
        >
          {mayuscula(f.nombre)}
        </Text>
        <View
          accessible
          accessibilityLabel={t('Dificultad') + ': ' + t(d.texto)}
          style={[
            estilos.fila,
            { gap: 2, backgroundColor: colores.verdeClaro, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
          ]}
        >
          {[1, 2, 3].map((i) => (
            <Ionicons key={i} name={i <= d.hojas ? 'leaf' : 'leaf-outline'} size={12} color={colores.verde} />
          ))}
          <Text style={{ color: colores.verde, fontSize: tam(12), fontWeight: '700', marginLeft: 4 }}>
            {t(d.texto)}
          </Text>
        </View>
      </View>
      <Dato icono="calendar-outline" texto={t('Se siembra') + ' ' + cuandoMeses(f.meses)} />
      {epoca.hasta ? (
        <Dato icono="hourglass-outline" texto={t('Ahora se puede sembrar, hasta el') + ' ' + fechaCorta(epoca.hasta)} />
      ) : null}
      <Dato icono="time-outline" texto={textoDias(f)} />
      <Dato
        icono={f.sol === 'pleno' ? 'sunny-outline' : 'partly-sunny-outline'}
        texto={t(f.sol === 'pleno' ? 'Pleno sol' : 'Aguanta la semisombra')}
      />
      <Dato icono="water-outline" texto={t(AGUA[f.agua])} />
      <Dato
        icono="resize-outline"
        texto={
          t('Deja') +
          ' ' +
          f.distancia +
          ' cm ' +
          t('entre plantas. En maceta, de') +
          ' ' +
          f.maceta +
          ' cm ' +
          t('de hondo como mínimo.')
        }
      />
      <Dato icono="bulb-outline" texto={f.consejo} />
      {conservar ? <Dato icono="snow-outline" texto={conservar} /> : null}
    </View>
  );
}

function textoDias({ dias, diasFrio, semillero }) {
  const base = t('Se cosecha en unos') + ' ' + dias + ' ' + t('días');
  if (semillero) return base + ' ' + t('si pones plantel, o') + ' ' + (dias + semillero) + ' ' + t('desde la semilla');
  if (diasFrio) return base + ', ' + t('o') + ' ' + diasFrio + ' ' + t('si se siembra en otoño o invierno');
  return base;
}

export default function Guia({ onCerrar, mes = new Date().getMonth() + 1 }) {
  const [filtro, setFiltro] = useState('todos');
  const lengua = idioma();
  const [busqueda, setBusqueda] = useState('');
  const contexto = useDatos();
  const zona = zonaDe(contexto && contexto.datos.ajustes);
  const fichas = filtrar(fichasGuia(filtro, mes, lengua, zona), busqueda, (f) => f.nombre);
  const dibujadas = usePorPartes(fichas, 1);
  return (
    <Pagina titulo={t('Guía de cultivos')} onCerrar={onCerrar}>
      <Text style={{ fontSize: tam(14), color: colores.gris, lineHeight: tam(20), marginBottom: 16 }}>
        {t('Si es tu primer huerto, empieza por aquí: lo básico y una ficha sencilla de cada cultivo.')}
      </Text>

      <Text style={[estilos.tarjetaTitulo, { fontSize: tam(18), marginBottom: 10 }]} accessibilityRole="header">
        {t('Lo básico')}
      </Text>
      {basicos(lengua).map((b) => (
        <View key={b.titulo} style={[estilos.tarjeta, estilos.fila, { gap: 12, alignItems: 'flex-start' }]}>
          <Ionicons name={b.icono} size={22} color={colores.verde} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.tarjetaTitulo}>{b.titulo}</Text>
            <Text style={{ fontSize: tam(14), color: colores.texto, lineHeight: tam(20), marginTop: 4 }}>
              {b.texto}
            </Text>
          </View>
        </View>
      ))}

      <Text
        style={[estilos.tarjetaTitulo, { fontSize: tam(18), marginTop: 10, marginBottom: 10 }]}
        accessibilityRole="header"
      >
        {t('Cultivos')}
      </Text>
      <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 10 }]}>
        {t('Fechas para')} {t(textoZona(zona.zona)).toLowerCase()}.{' '}
        {t(
          zona.origen === 'defecto'
            ? 'Pon tu ciudad en Mi cuenta y se ajustan a tu zona.'
            : 'Puedes cambiarlo en Mi cuenta, en Ubicación del huerto.',
        )}
      </Text>
      <Buscador valor={busqueda} onCambiar={setBusqueda} texto={t('Buscar un cultivo')} style={{ marginBottom: 10 }} />
      <Chips
        opciones={[
          { id: 'todos', texto: t('Todos') },
          { id: 'faciles', texto: t('Fáciles') },
          { id: 'mes', texto: t('Para sembrar ahora') },
        ]}
        valor={filtro}
        onCambiar={setFiltro}
      />
      {fichas.length ? (
        dibujadas.map((f) => <Ficha key={f.clave} f={f} epoca={epocaSiembra(f, hoy(), zona)} />)
      ) : (
        <Text style={estilos.vacio}>
          {t(busqueda.trim() ? 'No está en la guía con ese nombre.' : 'Este mes no toca sembrar ninguno de la guía.')}
        </Text>
      )}
    </Pagina>
  );
}
