import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '../../componentes/Icono';
import Buscador from '../../componentes/Buscador';
import Casilla from '../../componentes/Casilla';
import Chips from '../../componentes/Chips';
import IconoCultivo from '../../componentes/IconoCultivo';
import {
  calcularPlan,
  cultivosParaCalcular,
  espacioDelHuerto,
  MAX_PERSONAS,
  MAX_PLANTAS,
  plantasPara,
} from '../../cantidades';
import { claveCultivoCatalogo, cuandoMeses } from '../../consejos';
import { hoy } from '../../datos';
import { colores, estilos, tam, porTema } from '../../estilos';
import { nombreFicha } from '../../guia';
import { idioma, t } from '../../idioma';
import { usePorPartes } from '../../porPartes';
import { filtrar, numero } from '../../util';

function Contador({ valor, etiqueta, minimo, maximo, onCambiar }) {
  const est = crearEstilos();
  function boton(paso, icono, texto) {
    const nuevo = valor + paso;
    const fuera = nuevo < minimo || nuevo > maximo;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={texto + ': ' + etiqueta}
        disabled={fuera}
        onPress={() => onCambiar(nuevo)}
        style={[est.boton, fuera && est.apagado]}
      >
        <Ionicons name={icono} size={20} color={colores.verde} />
      </Pressable>
    );
  }
  return (
    <View style={[estilos.fila, { gap: 10 }]}>
      {boton(-1, 'remove', t('Quitar uno'))}
      <Text style={est.valor} accessibilityLiveRegion="polite" accessibilityLabel={etiqueta + ': ' + valor}>
        {valor}
      </Text>
      {boton(1, 'add', t('Añadir uno'))}
    </View>
  );
}

function Resultado({ plan, espacio }) {
  const est = crearEstilos();
  if (!plan.filas.length)
    return (
      <Text style={estilos.tarjetaTexto}>{t('Marca abajo lo que os gusta comer y te decimos cuánto sembrar.')}</Text>
    );
  const cabe = plan.metros <= espacio.libre;
  return (
    <View style={est.resultado} accessibilityLiveRegion="polite">
      <Text style={est.cifras}>
        {numero(plan.metros)} m2 - {t('unos')} {numero(plan.kilos, 0)} kg
      </Text>
      {espacio.total > 0 ? (
        <View style={[estilos.fila, { gap: 8, alignItems: 'flex-start' }]}>
          <Ionicons
            name={cabe ? 'checkmark-circle' : 'alert-circle'}
            size={20}
            color={cabe ? colores.verde : colores.naranja}
          />
          <Text style={est.texto}>
            {t(cabe ? 'Te cabe todo.' : 'No te cabe todo a la vez.')} {t('Tienes unos')} {numero(espacio.libre)} m2{' '}
            {t('libres, de')} {numero(espacio.total)} m2.
          </Text>
        </View>
      ) : (
        <Text style={est.suave}>{t('Pon los metros de tus parcelas y te diremos si te cabe.')}</Text>
      )}
    </View>
  );
}

function Fila({ cultivo, calculo, onMarcar, onPlantas, onSembrar }) {
  const est = crearEstilos();
  const nombre = nombreFicha(cultivo.clave, idioma());
  return (
    <View style={est.fila}>
      <View style={[estilos.fila, { gap: 12 }]}>
        <IconoCultivo cultivo={cultivo.clave} tamano={36} />
        <View style={est.lleno}>
          <Casilla marcada={Boolean(calculo)} onCambiar={onMarcar} texto={nombre} />
        </View>
      </View>
      {calculo ? (
        <View style={est.detalle}>
          <Text style={est.texto}>
            {calculo.plantas} {t(calculo.plantas === 1 ? 'planta' : 'plantas')} - {numero(calculo.metros)} m2 -{' '}
            {t('unos')} {numero(calculo.kilos)} kg
          </Text>
          <View style={est.acciones}>
            <Contador
              valor={calculo.plantas}
              etiqueta={t('Plantas de') + ' ' + nombre}
              minimo={1}
              maximo={MAX_PLANTAS}
              onCambiar={onPlantas}
            />
            {cultivo.epoca.enEpoca ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('Sembrar') + ' ' + nombre}
                onPress={onSembrar}
                style={[estilos.botonSecundario, { minHeight: 44, paddingVertical: 6 }]}
              >
                <Text style={estilos.botonSecundarioTexto}>{t('Sembrar')}</Text>
              </Pressable>
            ) : null}
          </View>
          {cultivo.epoca.enEpoca ? null : (
            <Text style={est.suave}>
              {t('Se siembra')} {cuandoMeses(cultivo.epoca.meses)}.
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

export function useCantidades(datos) {
  const [personas, setPersonas] = useState(2);
  const [cambios, setCambios] = useState({});
  const [tuyos] = useState(() => {
    const sembrados = new Set(datos.siembras.map((s) => claveCultivoCatalogo(s.cultivo)));
    return cultivosParaCalcular(datos, hoy(), false)
      .map((x) => x.clave)
      .filter((clave) => sembrados.has(clave));
  });
  const [elegidos, setElegidos] = useState(tuyos);

  function cambiarPersonas(n) {
    setPersonas(n);
    setCambios({});
  }

  function marcar(clave, si) {
    setElegidos(si ? [...elegidos, clave] : elegidos.filter((x) => x !== clave));
    setCambios({ ...cambios, [clave]: plantasPara(clave, personas) });
  }

  function ponerPlantas(clave, n) {
    setCambios({ ...cambios, [clave]: n });
  }

  return { personas, cambios, tuyos, elegidos, cambiarPersonas, marcar, ponerPlantas };
}

export default function Cantidades({ datos, cuentas, onSembrar }) {
  const est = crearEstilos();
  const { personas, cambios, tuyos, elegidos, cambiarPersonas, marcar, ponerPlantas } = cuentas;
  const [vista, setVista] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const plan = calcularPlan(elegidos, personas, cambios);
  const lengua = idioma();
  const lista = filtrar(cultivosParaCalcular(datos, hoy(), vista === 'ahora'), busqueda, (c) =>
    nombreFicha(c.clave, lengua),
  ).sort(
    (a, b) =>
      Number(tuyos.includes(b.clave)) - Number(tuyos.includes(a.clave)) ||
      nombreFicha(a.clave, lengua).localeCompare(nombreFicha(b.clave, lengua)),
  );
  const dibujadas = usePorPartes(lista, 6);

  return (
    <>
      <View style={estilos.tarjeta}>
        <View style={[estilos.fila, { justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }]}>
          <Text style={estilos.tarjetaTitulo}>{t('¿Cuántos sois en casa?')}</Text>
          <Contador
            valor={personas}
            etiqueta={t('Personas')}
            minimo={1}
            maximo={MAX_PERSONAS}
            onCambiar={cambiarPersonas}
          />
        </View>
        <Resultado plan={plan} espacio={espacioDelHuerto(datos, hoy())} />
      </View>
      <Buscador valor={busqueda} onCambiar={setBusqueda} texto={t('Buscar un cultivo')} style={{ marginBottom: 10 }} />
      <Chips
        opciones={[
          { id: 'todos', texto: t('Todos') },
          { id: 'ahora', texto: t('Para sembrar ahora') },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      <View style={estilos.tarjeta}>
        {dibujadas.map((c) => {
          const calculo = plan.filas.find((f) => f.clave === c.clave);
          return (
            <Fila
              key={c.clave}
              cultivo={c}
              calculo={calculo}
              onMarcar={(si) => marcar(c.clave, si)}
              onPlantas={(n) => ponerPlantas(c.clave, n)}
              onSembrar={() => onSembrar({ cultivo: nombreFicha(c.clave, lengua), cantidad: calculo.plantas })}
            />
          );
        })}
        {lista.length ? null : (
          <Text style={est.suave}>
            {t(busqueda ? 'No hay ningún cultivo con ese nombre.' : 'Este mes no toca sembrar ninguno.')}
          </Text>
        )}
      </View>
      <Text style={est.suave}>
        {t(
          'Son cantidades orientativas para comer en fresco una temporada. Depende de la tierra, el sol y la variedad.',
        )}
      </Text>
    </>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    lleno: { flex: 1 },
    boton: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.verdeClaro,
    },
    apagado: { opacity: 0.4 },
    valor: { minWidth: 34, textAlign: 'center', fontSize: tam(18), fontWeight: '700', color: colores.texto },
    resultado: { gap: 8, marginTop: 14 },
    cifras: { fontSize: tam(22), fontWeight: '700', color: colores.verde },
    texto: { flexShrink: 1, fontSize: tam(14), color: colores.texto, lineHeight: tam(20) },
    suave: { fontSize: tam(13), color: colores.gris, lineHeight: tam(19) },
    fila: { borderBottomWidth: 1, borderColor: colores.borde, paddingVertical: 6 },
    detalle: { gap: 8, paddingLeft: 48, paddingBottom: 10 },
    acciones: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
  }),
);
