import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import IconoCultivo from '../../componentes/IconoCultivo';
import { filasCultivos } from '../../calendarioAnual';
import { textoZona, zonaDe } from '../../clima';
import { cuandoMeses } from '../../consejos';
import { nombreMes } from '../../cultivos';
import { hoy } from '../../datos';
import { colores, estilos, tam } from '../../estilos';
import { nombreFicha } from '../../guia';
import { idioma, t } from '../../idioma';
import { usePorPartes } from '../../porPartes';
import { crearEstilos } from './estilos';
import { BotonSembrar, Cabecera, Leyenda, MESES } from './piezas';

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

export default function Cultivos({ datos, onSembrar }) {
  const est = crearEstilos();
  const [mes, setMes] = useState(null);
  const [abierto, setAbierto] = useState(null);
  const zona = zonaDe(datos.ajustes);
  const filas = filasCultivos(zona, Number(hoy().slice(0, 4)), mes).sort((a, b) =>
    nombreFicha(a.clave, idioma()).localeCompare(nombreFicha(b.clave, idioma())),
  );
  const dibujadas = usePorPartes(filas, 6);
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
      {dibujadas.map((f) => (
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
