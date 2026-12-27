import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, esSencillo, estilos, tam } from '../estilos';
import { confirmar } from '../confirmar';
import { camposVisibles, prepararInicial, revisarCampos, tieneExtras, vaPlegado } from '../camposFormulario';
import Pagina from './Pagina';
import Control from './formulario/Control';
import { Rapidos, Recomendadas, Sugerencias } from './formulario/Opciones';
import { t } from '../idioma';
import { conTeclado } from '../web';

function BotonExtras({ abierto, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={abierto}
      onPress={onPress}
      style={[estilos.fila, { gap: 8, minHeight: 48, marginTop: 16, alignSelf: 'flex-start', paddingRight: 12 }]}
    >
      <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={20} color={colores.verde} />
      <Text style={{ color: colores.verde, fontSize: tam(15), fontWeight: '700' }}>
        {t(abierto ? 'Menos datos' : 'Más datos (opcional)')}
      </Text>
    </Pressable>
  );
}

export default function Formulario({ titulo, campos, inicial, onGuardar, onCerrar, onBorrar, ayuda, validar }) {
  const [valores, setValores] = useState(() => prepararInicial(campos, inicial));
  const [error, setError] = useState('');
  const [malo, setMalo] = useState(null);
  const [inicio] = useState(() => JSON.stringify(valores));
  const [sencillo] = useState(esSencillo);
  const plegado = (c) => vaPlegado(c, valores, sencillo);
  const [extras, setExtras] = useState(() => tieneExtras(campos.filter(plegado), valores));
  const [preparando, setPreparando] = useState(0);
  const [esperando, setEsperando] = useState(false);
  const refs = useRef({});
  const alturas = useRef({});
  const tocados = useRef(new Set());
  const refScroll = useRef(null);

  function cambiar(clave, valor) {
    tocados.current.add(clave);
    const campo = campos.find((c) => c.clave === clave);
    setValores((v) => {
      const nuevo = typeof valor === 'function' ? valor(v[clave]) : valor;
      const arrastra = campo && campo.arrastra ? campo.arrastra(nuevo, v) : {};
      const libres = Object.entries(arrastra).filter(([otra]) => !tocados.current.has(otra));
      return { ...v, ...Object.fromEntries(libres), [clave]: nuevo };
    });
    setError('');
    setMalo(null);
  }

  function ocupar(cuantas, bien = true) {
    setPreparando((n) => n + cuantas);
    if (!bien) setEsperando(false);
  }

  function fallar(clave, texto) {
    setError(texto);
    setMalo(clave);
    if (!extras && campos.some((c) => c.clave === clave && plegado(c))) {
      setExtras(true);
      return;
    }
    llevarA(clave);
  }

  function llevarA(clave) {
    const scroll = refScroll.current;
    if (scroll && scroll.scrollTo && alturas.current[clave] !== undefined)
      scroll.scrollTo({ y: Math.max(0, alturas.current[clave] - 8), animated: false });
    const campo = refs.current[clave];
    if (campo && campo.focus) campo.focus();
  }

  useEffect(() => {
    if (!extras || !malo) return undefined;
    const espera = setTimeout(() => llevarA(malo), 50);
    return () => clearTimeout(espera);
  }, [extras, malo]);

  function cerrar() {
    if (JSON.stringify(valores) === inicio) onCerrar();
    else confirmar(t('Tienes cambios sin guardar. ¿Quieres salir?'), onCerrar, 'Salir sin guardar');
  }

  function enviar() {
    const { clave, texto, limpio } = revisarCampos(campos, valores);
    if (clave) {
      fallar(clave, texto);
      return;
    }
    const fallo = validar ? validar(limpio) : null;
    if (fallo) {
      if (fallo.clave) fallar(fallo.clave, fallo.texto);
      else setError(fallo);
      return;
    }
    onGuardar(limpio);
  }

  const enviarAhora = useEffectEvent(enviar);

  useEffect(() => {
    if (!esperando || preparando) return;
    setEsperando(false);
    enviarAhora();
  }, [esperando, preparando]);

  const consejos = (ayuda ? ayuda(valores) : []).map((a, i) => (
    <View
      key={i}
      style={[
        estilos.fila,
        {
          gap: 10,
          alignItems: 'flex-start',
          marginTop: 14,
          padding: 12,
          borderRadius: 10,
          backgroundColor: a.tono === 'mal' ? colores.rojoClaro : colores.verdeClaro,
        },
      ]}
    >
      <Ionicons
        name={a.tono === 'mal' ? 'warning-outline' : 'happy-outline'}
        size={18}
        color={a.tono === 'mal' ? colores.rojo : colores.verde}
      />
      <Text style={{ flex: 1, fontSize: tam(14), lineHeight: tam(20), color: colores.texto }}>{a.texto}</Text>
    </View>
  ));

  const pie = (
    <>
      {error && !malo ? (
        <View accessibilityRole="alert" style={[estilos.fila, { gap: 8, marginBottom: 10 }]}>
          <Ionicons name="alert-circle" size={20} color={colores.rojo} />
          <Text style={{ flex: 1, color: colores.rojo, fontSize: tam(15), fontWeight: '600' }}>{error}</Text>
        </View>
      ) : null}
      <View style={[estilos.fila, { gap: 12 }]}>
        <Pressable accessibilityRole="button" style={[estilos.botonSecundario, { flex: 1 }]} onPress={cerrar}>
          <Text style={estilos.botonSecundarioTexto}>{t('Cancelar')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[estilos.boton, { flex: 2 }]}
          onPress={() => (preparando ? setEsperando(true) : enviar())}
        >
          <Text style={estilos.botonTexto}>{t(esperando ? 'Preparando la foto...' : 'Guardar')}</Text>
        </Pressable>
      </View>
    </>
  );

  const mostrados = camposVisibles(campos, valores);
  const basicos = mostrados.filter((c) => !plegado(c));
  const resto = mostrados.filter(plegado);

  const pintar = (c) => (
    <View key={c.clave} onLayout={(e) => (alturas.current[c.clave] = e.nativeEvent.layout.y)}>
      <Text style={[estilos.etiqueta, malo === c.clave && { color: colores.rojo }]}>
        {c.etiqueta}
        {c.obligatorio ? ' *' : ''}
      </Text>
      {error && malo === c.clave ? (
        <View accessibilityRole="alert" style={[estilos.fila, { gap: 6, marginBottom: 8 }]}>
          <Ionicons name="alert-circle" size={18} color={colores.rojo} />
          <Text style={{ flex: 1, color: colores.rojo, fontSize: tam(14), fontWeight: '600' }}>{error}</Text>
        </View>
      ) : null}
      <Control
        campo={c}
        valores={valores}
        malo={malo === c.clave}
        onCambio={(v) => cambiar(c.clave, v)}
        onOcupado={ocupar}
        refEntrada={(r) => (refs.current[c.clave] = r)}
      />
      {c.sugerencias ? (
        <Sugerencias
          lista={c.sugerencias(valores[c.clave] || '', valores)}
          valor={valores[c.clave]}
          onElegir={(v) => {
            cambiar(c.clave, v);
            if (conTeclado() && refs.current[c.clave]) refs.current[c.clave].focus();
          }}
        />
      ) : null}
      {c.recomendadas ? (
        <Recomendadas {...c.recomendadas(valores)} valor={valores[c.clave]} onElegir={(v) => cambiar(c.clave, v)} />
      ) : null}
      {c.rapidos ? (
        <Rapidos
          opciones={c.rapidos}
          unidad={c.unidad}
          valor={valores[c.clave]}
          onElegir={(v) => cambiar(c.clave, v)}
        />
      ) : null}
      {c.pista && c.pista(valores) ? (
        <Text style={[estilos.tarjetaTexto, { marginTop: 6 }]}>{c.pista(valores)}</Text>
      ) : null}
      {c.ayudaAqui ? consejos : null}
    </View>
  );

  return (
    <Pagina titulo={titulo} onCerrar={cerrar} refScroll={refScroll} ancho={720} pie={pie}>
      {basicos.map(pintar)}
      {resto.length ? <BotonExtras abierto={extras} onPress={() => setExtras(!extras)} /> : null}
      {extras ? resto.map(pintar) : null}
      {campos.some((c) => c.ayudaAqui) ? null : consejos}
      {onBorrar ? (
        <Pressable
          accessibilityRole="button"
          style={[estilos.fila, { marginTop: 20, minHeight: 48, justifyContent: 'center', padding: 8, gap: 6 }]}
          onPress={onBorrar}
        >
          <Ionicons name="trash-outline" size={18} color={colores.rojo} />
          <Text style={{ color: colores.rojo, fontSize: tam(15), fontWeight: '600' }}>{t('Borrar')}</Text>
        </Pressable>
      ) : null}
    </Pagina>
  );
}
