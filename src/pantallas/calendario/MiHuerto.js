import { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import Chips from '../../componentes/Chips';
import IconoCultivo from '../../componentes/IconoCultivo';
import { aniosConDatos, barrasDelAnio, mesesDeCosecha, posicionEnAnio } from '../../calendarioAnual';
import { nombreMes } from '../../cultivos';
import { hoy } from '../../datos';
import { colores, estilos, tam } from '../../estilos';
import { nombreFicha } from '../../guia';
import { idioma, t } from '../../idioma';
import { usePorPartes } from '../../porPartes';
import { fechaCorta, verFecha } from '../../util';
import { crearEstilos } from './estilos';
import { BotonSembrar, Cabecera, Leyenda } from './piezas';

function Meses({ datos, onSembrar }) {
  const est = crearEstilos();
  const meses = mesesDeCosecha(datos, hoy());
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.tarjetaTitulo} accessibilityRole="header" aria-level={2}>
        {t('¿Qué meses tendrás cosecha?')}
      </Text>
      <Text style={[estilos.tarjetaTexto, { fontSize: tam(14), lineHeight: tam(20) }]}>
        {t('Según lo que tienes sembrado. En los meses vacíos te decimos qué puedes sembrar a tiempo.')}
      </Text>
      {meses.map((m) => (
        <View key={m.clave} style={est.mesFila}>
          <View style={est.mesTitulo}>
            <Ionicons
              name={m.cultivos.length ? 'basket' : 'basket-outline'}
              size={18}
              color={m.cultivos.length ? colores.verde : colores.gris}
            />
            <Text style={est.mesNombre}>
              {t(nombreMes(m.mes))} {m.anio}
            </Text>
          </View>
          {m.cultivos.length ? <Text style={est.texto}>{m.cultivos.join(', ')}</Text> : null}
          {!m.cultivos.length && !m.ideas.length ? (
            <Text style={est.textoSuave}>{t('Sin cosecha. Ya no da tiempo a sembrar nada para este mes.')}</Text>
          ) : null}
          {m.ideas.length ? (
            <Text style={est.textoSuave}>{t('Sin cosecha. Para tener algo, puedes sembrar:')}</Text>
          ) : null}
          {m.ideas.map((i) => {
            const nombre = nombreFicha(i.clave, idioma());
            const ya = i.sembrar <= hoy();
            return (
              <View key={i.clave} style={est.idea}>
                <IconoCultivo cultivo={i.clave} tamano={34} />
                <View style={est.lleno}>
                  <Text style={est.nombre}>{nombre}</Text>
                  <Text style={est.textoSuave}>
                    {ya ? t('Siémbralo ya') : t('Hacia el') + ' ' + fechaCorta(i.sembrar)}
                    {i.tienes ? ' - ' + t('tienes semillas') : ''}
                  </Text>
                </View>
                {ya ? <BotonSembrar nombre={nombre} onPress={() => onSembrar(nombre)} /> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function textoBarra(b) {
  const partes = [b.nombre, t('sembrado el') + ' ' + verFecha(b.desde)];
  if (b.cosechas.length) partes.push(t('cosechado hasta el') + ' ' + verFecha(b.hasta));
  else if (b.prevista) partes.push(t('cosecha hacia el') + ' ' + verFecha(b.prevista));
  return partes.join(', ');
}

export default function MiHuerto({ datos, onSembrar }) {
  const est = crearEstilos();
  const actual = Number(hoy().slice(0, 4));
  const [anio, setAnio] = useState(actual);
  const anios = aniosConDatos(datos, hoy());
  const barras = barrasDelAnio(datos, anio);
  const dibujadas = usePorPartes(barras, 1);
  const linea = anio === actual ? posicionEnAnio(hoy(), anio) * 100 + '%' : null;
  return (
    <>
      <Meses datos={datos} onSembrar={onSembrar} />
      <View style={estilos.tarjeta}>
        <Text style={[estilos.tarjetaTitulo, { marginBottom: 10 }]} accessibilityRole="header" aria-level={2}>
          {t('Tus siembras en el año')}
        </Text>
        {anios.length > 1 ? (
          <Chips opciones={anios.map((a) => ({ id: a, texto: String(a) }))} valor={anio} onCambiar={setAnio} />
        ) : null}
        {barras.length ? (
          <>
            <Leyenda
              partes={[
                { color: colores.verde, texto: t('Creciendo') },
                { color: colores.terracota, texto: t('Cosecha') },
              ]}
            />
            <Cabecera />
            {dibujadas.map((b) => (
              <View key={b.id} style={est.filaBarra} accessible accessibilityLabel={textoBarra(b)}>
                <View style={[estilos.fila, { gap: 8 }]}>
                  <IconoCultivo cultivo={b.siembra.cultivo} tamano={26} />
                  <Text style={est.nombre}>{b.nombre}</Text>
                </View>
                <View style={est.pista}>
                  {linea ? <View style={[est.hoy, { left: linea }]} /> : null}
                  <View style={[est.barra, { left: b.inicio * 100 + '%', width: (b.fin - b.inicio) * 100 + '%' }]} />
                  {(b.cosechas.length ? b.puntos : b.prevista && b.fin < 1 ? [b.fin] : []).map((p, i) => (
                    <View key={i} style={[est.punto, { left: p * 100 + '%' }]} />
                  ))}
                </View>
              </View>
            ))}
            {linea ? <Text style={est.textoSuave}>{t('La raya vertical es hoy.')}</Text> : null}
          </>
        ) : (
          <Text style={estilos.tarjetaTexto}>{t('Este año no hay siembras apuntadas.')}</Text>
        )}
      </View>
    </>
  );
}
