import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cuandoMeses } from '../../consejos';
import { hoy } from '../../datos';
import { colores, estilos, tam, porTema } from '../../estilos';
import { t } from '../../idioma';
import { planoASiembras } from '../../planoASiembras';
import { mayuscula } from '../../util';
import { Ionicons } from '../Icono';
import IconoCultivo from '../IconoCultivo';

function detalle({ casillas, plantas }) {
  const texto = casillas + ' ' + t(casillas === 1 ? 'casilla' : 'casillas');
  if (!plantas) return texto;
  return texto + ' - ' + t('caben unas') + ' ' + plantas + ' ' + t(plantas === 1 ? 'planta' : 'plantas');
}

function Lista({ lista, parcela, nombre, onSembrar }) {
  const est = crearEstilos();
  return (
    <>
      {lista.map((x) => (
        <View key={x.clave} style={[estilos.fila, est.cultivo]}>
          <IconoCultivo cultivo={x.clave} tamano={36} />
          <View style={est.textos}>
            <Text style={est.nombre}>{mayuscula(nombre(x.clave))}</Text>
            <Text style={est.detalle}>{detalle(x)}</Text>
            {x.sembrado ? <Text style={est.hecho}>{t('Ya está sembrado')}</Text> : null}
            {!x.sembrado && !x.epoca.enEpoca ? (
              <Text style={est.detalle}>{t('Se siembra') + ' ' + cuandoMeses(x.epoca.meses) + '.'}</Text>
            ) : null}
          </View>
          {!x.sembrado && x.epoca.enEpoca ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('Sembrar') + ' ' + nombre(x.clave)}
              onPress={() =>
                onSembrar({
                  cultivo: mayuscula(nombre(x.clave)),
                  parcelaId: parcela.id,
                  ...(x.plantas ? { cantidad: x.plantas } : {}),
                })
              }
              style={estilos.botonSecundario}
            >
              <Text style={estilos.botonSecundarioTexto}>{t('Sembrar')}</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </>
  );
}

export default function PasarASiembras({ datos, parcela, plano, nombre, onSembrar }) {
  const est = crearEstilos();
  const [abierto, setAbierto] = useState(false);
  const lista = planoASiembras(datos, parcela, plano, hoy());
  if (!lista.length) return null;
  return (
    <View style={estilos.tarjeta}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={abierto}
        onPress={() => setAbierto(!abierto)}
        style={[estilos.fila, est.cabecera]}
      >
        <Ionicons name="leaf-outline" size={20} color={colores.verde} />
        <Text style={est.titulo}>{t('Apuntar lo que siembres del plano')}</Text>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={20} color={colores.verde} />
      </Pressable>
      {abierto ? <Lista lista={lista} parcela={parcela} nombre={nombre} onSembrar={onSembrar} /> : null}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    cabecera: { gap: 10, minHeight: 44 },
    titulo: { flex: 1, fontSize: tam(15), fontWeight: '700', color: colores.verde },
    cultivo: { gap: 12, marginTop: 14 },
    textos: { flex: 1 },
    nombre: { fontSize: tam(15), fontWeight: '700', color: colores.texto },
    detalle: { fontSize: tam(13), color: colores.gris, lineHeight: tam(19) },
    hecho: { fontSize: tam(13), fontWeight: '700', color: colores.verde },
  }),
);
