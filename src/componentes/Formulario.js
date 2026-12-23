import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, esSencillo, estiloChip, estilos, tam } from '../estilos';
import { leerFecha, verFecha } from '../util';
import SelectorFecha from './SelectorFecha';
import CampoFotos from './CampoFotos';
import { confirmar } from '../confirmar';
import Pagina from './Pagina';
import IconoCultivo from './IconoCultivo';
import { t } from '../idioma';
import { conTeclado, marcado } from '../web';
import { AVISO_CODIGO, pareceCodigo } from '../seguro';

function Desplegable({ opciones, valor, onCambio, etiqueta }) {
  const [abierto, setAbierto] = useState(false);
  const elegida = opciones.find((o) => o.valor === valor);
  if (opciones.length === 0) {
    return <Text style={estilos.tarjetaTexto}>{t('No hay opciones. Crea primero el dato necesario.')}</Text>;
  }
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={etiqueta ? etiqueta + ': ' + (elegida ? elegida.texto : t('Elegir')) : undefined}
        aria-expanded={abierto}
        style={[estilos.input, estilos.fila, { justifyContent: 'space-between' }]}
        onPress={() => setAbierto(!abierto)}
      >
        <Text style={{ fontSize: tam(15), color: elegida ? colores.texto : colores.gris }}>
          {elegida ? elegida.texto : t('Elegir')}
        </Text>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={18} color={colores.gris} />
      </Pressable>
      {abierto ? (
        <View
          style={{
            backgroundColor: colores.superficie,
            borderWidth: 1,
            borderColor: colores.borde,
            borderRadius: 14,
            overflow: 'hidden',
            marginTop: 4,
          }}
        >
          {opciones.map((o) => (
            <Pressable
              accessibilityRole="button"
              {...marcado(o.valor === valor)}
              key={o.valor}
              onPress={() => {
                onCambio(o.valor);
                setAbierto(false);
              }}
              style={{
                minHeight: 48,
                justifyContent: 'center',
                paddingHorizontal: 14,
                backgroundColor: o.valor === valor ? colores.verdeClaro : 'transparent',
              }}
            >
              <Text style={{ fontSize: tam(15), color: colores.texto }}>{o.texto}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Sugerencias({ lista, valor, onElegir }) {
  if (lista.opciones.every((o) => o.texto === valor)) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[estilos.tarjetaTexto, { marginTop: 0, marginBottom: 6 }]}>{lista.titulo}</Text>
      <View role="group" aria-label={lista.titulo} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {lista.opciones.map((o) => {
          const e = estiloChip(o.texto === valor);
          return (
            <Pressable
              key={o.clave}
              accessibilityRole="button"
              {...marcado(o.texto === valor)}
              style={[e.caja, estilos.fila, { gap: 6, minHeight: 44 }, lista.sinIcono ? null : { paddingLeft: 8 }]}
              onPress={() => onElegir(o.texto)}
            >
              {lista.sinIcono ? null : <IconoCultivo cultivo={o.clave} tamano={30} fondo={false} />}
              <Text style={e.texto}>{o.texto}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Rapidos({ opciones, unidad, valor, onElegir }) {
  return (
    <View
      role="group"
      aria-label={t('Cantidades rápidas')}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}
    >
      {opciones.map((n) => {
        const e = estiloChip(String(valor) === String(n));
        return (
          <Pressable
            key={n}
            accessibilityRole="button"
            {...marcado(String(valor) === String(n))}
            style={[e.caja, { minHeight: 44, minWidth: 52, alignItems: 'center' }]}
            onPress={() => onElegir(String(n))}
          >
            <Text style={e.texto}>{unidad ? n + ' ' + unidad : n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Chips({ opciones, valor, onCambio, etiqueta }) {
  return (
    <View role="group" aria-label={etiqueta} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {opciones.map((o) => {
        const e = estiloChip(o.valor === valor);
        return (
          <Pressable
            accessibilityRole="button"
            {...marcado(o.valor === valor)}
            key={o.valor}
            style={e.caja}
            onPress={() => onCambio(o.valor)}
          >
            <Text style={e.texto}>{o.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function prepararInicial(campos, inicial) {
  const v = { ...inicial };
  campos.forEach((c) => {
    if ((v[c.clave] === undefined || v[c.clave] === null) && c.defecto !== undefined) v[c.clave] = c.defecto;
    if (c.tipo === 'fecha') v[c.clave] = verFecha(v[c.clave]);
    if (c.tipo === 'numero' && v[c.clave] !== undefined && v[c.clave] !== '')
      v[c.clave] = String(v[c.clave]).replace('.', ',');
  });
  return v;
}

function estaVacio(v) {
  return v === undefined || v === null || String(v).trim() === '';
}

function aBotones(campo) {
  return esSencillo() && campo.opciones.length > 0 && campo.opciones.length <= 4;
}

export function tieneExtras(campos, valores) {
  return campos.some((c) => c.extra && !estaVacio(valores[c.clave]) && valores[c.clave] !== c.defecto);
}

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
  const [corto] = useState(() => esSencillo() && campos.some((c) => c.extra));
  const [extras, setExtras] = useState(() => tieneExtras(campos, valores));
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
    if (corto && !extras && campos.some((c) => c.clave === clave && c.extra)) {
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
    const limpio = { ...valores };
    const visibles = campos.filter((c) => !c.visible || c.visible(valores));
    campos.forEach((c) => {
      if (!visibles.some((x) => x.clave === c.clave)) delete limpio[c.clave];
    });
    for (const c of visibles) {
      const v = valores[c.clave];
      const vacio = estaVacio(v);
      if (c.obligatorio && vacio) {
        fallar(c.clave, t('Falta rellenar:') + ' ' + c.etiqueta);
        return;
      }
      if (vacio) continue;
      if (typeof v === 'string' && pareceCodigo(v)) {
        fallar(c.clave, c.etiqueta + ' ' + t(AVISO_CODIGO));
        return;
      }
      if (c.tipo === 'numero') {
        const n = Number(String(v).replace(',', '.'));
        if (isNaN(n) || n < 0) {
          fallar(c.clave, c.etiqueta + ' ' + t('tiene que ser un número'));
          return;
        }
        limpio[c.clave] = n;
      }
      if (c.tipo === 'fecha') {
        const f = leerFecha(v);
        if (!f) {
          fallar(c.clave, c.etiqueta + ' ' + t('tiene que ser una fecha DD/MM/AAAA'));
          return;
        }
        limpio[c.clave] = f;
      }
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

  const mostrados = campos.filter((c) => !c.visible || c.visible(valores));
  const basicos = corto ? mostrados.filter((c) => !c.extra) : mostrados;
  const resto = corto ? mostrados.filter((c) => c.extra) : [];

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
      {c.tipo === 'desplegable' && !aBotones(c) ? (
        <Desplegable
          etiqueta={c.etiqueta}
          opciones={c.opciones}
          valor={valores[c.clave]}
          onCambio={(v) => cambiar(c.clave, v)}
        />
      ) : c.tipo === 'fecha' ? (
        <SelectorFecha
          etiqueta={c.etiqueta}
          valor={valores[c.clave]}
          desde={c.desde ? valores[c.desde] : null}
          onCambio={(v) => cambiar(c.clave, v)}
        />
      ) : c.tipo === 'fotos' ? (
        <CampoFotos
          soloVer={c.soloVer}
          etiqueta={c.etiqueta}
          valor={valores[c.clave]}
          onCambio={(v) => cambiar(c.clave, v)}
          onOcupado={ocupar}
        />
      ) : c.tipo === 'chips' || c.tipo === 'desplegable' ? (
        <Chips
          etiqueta={c.etiqueta}
          opciones={c.opciones}
          valor={valores[c.clave]}
          onCambio={(v) => cambiar(c.clave, v)}
        />
      ) : (
        <TextInput
          ref={(r) => {
            refs.current[c.clave] = r;
          }}
          accessibilityLabel={c.etiqueta}
          aria-invalid={malo === c.clave ? true : undefined}
          style={[
            estilos.input,
            malo === c.clave ? { borderColor: colores.rojo, borderWidth: 2 } : null,
            c.tipo === 'largo' ? { height: 96, paddingTop: 12, textAlignVertical: 'top' } : null,
          ]}
          value={valores[c.clave] === undefined || valores[c.clave] === null ? '' : String(valores[c.clave])}
          onChangeText={(v) => cambiar(c.clave, v)}
          keyboardType={
            c.tipo === 'numero' ? 'decimal-pad' : c.tipo === 'fecha' ? 'numbers-and-punctuation' : 'default'
          }
          placeholder={c.tipo === 'fecha' ? t('DD/MM/AAAA') : c.ejemplo || ''}
          placeholderTextColor={colores.gris}
          multiline={c.tipo === 'largo'}
        />
      )}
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
      {c.rapidos ? (
        <Rapidos
          etiqueta={c.etiqueta}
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
