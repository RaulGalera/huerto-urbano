import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import { colores, estilos, tam, porTema } from '../estilos';
import { useCuenta } from '../cuenta';
import { hoy, useDatos } from '../datos';
import { leerDatos } from '../copiaLocal';
import { vacio } from '../modelo';
import { crearDatosEjemplo } from '../ejemplo';
import { nombreFicha } from '../guia';
import { normalizar, origenPrecio, preciosIniciales } from '../precios';
import { numero, verFecha } from '../util';
import { sumaLitros } from '../riego';
import { AVISO_CODIGO, pareceCodigo } from '../seguro';
import { confirmar } from '../confirmar';
import { t } from '../idioma';

function Seccion({ icono, titulo, aviso, children }) {
  return (
    <View style={estilos.tarjeta}>
      <View style={[estilos.fila, { gap: 8, marginBottom: 6 }]}>
        <Ionicons name={icono} size={20} color={colores.naranja} />
        <Text style={estilos.tarjetaTitulo} accessibilityRole="header">
          {titulo}
        </Text>
      </View>
      {children}
      {aviso ? (
        <Text role="status" aria-live="polite" style={{ color: aviso.color, marginTop: 12 }}>
          {aviso.texto}
        </Text>
      ) : null}
    </View>
  );
}

function aTexto(n) {
  return String(n).replace('.', ',');
}

function textoOrigen(cultivo, valor) {
  const o = origenPrecio(cultivo, aNumero(valor));
  if (!o) return null;
  if (o.aMano) return t('Cambiado a mano');
  const partes = [t(o.nombre), t(o.tipo)];
  if (o.nota) partes.push(t(o.nota));
  if (o.fecha) partes.push(verFecha(o.fecha));
  return partes.join(', ');
}

function aNumero(texto) {
  const n = Number(String(texto).replace(',', '.'));
  return isNaN(n) || n < 0 ? null : n;
}

export default function Admin() {
  const est = crearEstilos();
  const { usuarios, usuario, config, guardarConfig, cambiarRol, borrarUsuario, nube } = useCuenta();
  const { datos, reemplazar } = useDatos();
  const [precios, setPrecios] = useState(() =>
    Object.entries(config.precios).map(([k, v]) => ({ cultivo: k, precio: aTexto(v) })),
  );
  const [agua, setAgua] = useState(aTexto(config.precioAgua));
  const [impuestos, setImpuestos] = useState(aTexto(config.impuestos));
  const [nuevoCultivo, setNuevoCultivo] = useState('');
  const [nuevoPrecio, setNuevoPrecio] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [stats, setStats] = useState(null);
  const admins = usuarios.filter((u) => u.rol === 'admin').length;

  const cargarStats = useEffectEvent((usuarios, datos) => {
    let vivo = true;
    if (nube) {
      nube
        .api('GET', '/estadisticas')
        .then((r) => vivo && setStats({ ...r, porUsuario: usuarios.map((u) => r.porUsuario[u.id] || 0) }))
        .catch(() => {});
      return () => {
        vivo = false;
      };
    }
    Promise.all(usuarios.map((u) => (u.id === usuario.id ? datos : leerDatos(u.id)))).then((todos) => {
      if (!vivo) return;
      const suma = (campo) => todos.reduce((a, d) => a + d[campo].length, 0);
      const kilos = todos.reduce((a, d) => a + d.cosechas.reduce((b, c) => b + (Number(c.kilos) || 0), 0), 0);
      const litros = todos.reduce((a, d) => a + sumaLitros(d.riegos, d.parcelas), 0);
      setStats({
        parcelas: suma('parcelas'),
        siembras: suma('siembras'),
        kilos,
        litros,
        porUsuario: todos.map((d) => d.parcelas.length),
      });
    });
    return () => {
      vivo = false;
    };
  });

  useEffect(() => cargarStats(usuarios, datos), [usuarios, datos]);

  function avisar(seccion, texto, error) {
    setMensaje({ seccion, texto, color: error ? colores.rojo : colores.verde });
  }

  function aviso(seccion) {
    return mensaje && mensaje.seccion === seccion ? mensaje : null;
  }

  async function guardarPrecios() {
    const lista = {};
    for (const p of precios) {
      const n = aNumero(p.precio);
      if (n === null) return avisar('precios', t('Precio no válido en') + ' ' + p.cultivo, true);
      lista[p.cultivo] = n;
    }
    const a = aNumero(agua);
    const i = aNumero(impuestos);
    if (a === null) return avisar('precios', t('Precio del agua no válido'), true);
    if (i === null || i > 100) return avisar('precios', t('Impuestos tiene que estar entre 0 y 100'), true);
    const error = await guardarConfig({ ...config, precios: lista, precioAgua: a, impuestos: i });
    avisar('precios', t(error || 'Precios guardados'), !!error);
  }

  function anadirCultivo() {
    const c = normalizar(nuevoCultivo);
    const n = aNumero(nuevoPrecio);
    if (!c || n === null) return avisar('precios', t('Escribe el cultivo y un precio válido'), true);
    if (pareceCodigo(nuevoCultivo)) return avisar('precios', t('Nuevo cultivo') + ' ' + t(AVISO_CODIGO), true);
    setPrecios([...precios.filter((p) => p.cultivo !== c), { cultivo: c, precio: aTexto(n) }]);
    setNuevoCultivo('');
    setNuevoPrecio('');
    avisar('precios', t('Cultivo añadido. Pulsa Guardar precios para confirmar.'));
  }

  function restaurar() {
    confirmar(
      t('¿Volver a los precios por defecto?'),
      () => {
        setPrecios(Object.entries(preciosIniciales).map(([k, v]) => ({ cultivo: k, precio: aTexto(v) })));
        avisar('precios', t('Precios restaurados. Pulsa Guardar precios para confirmar.'));
      },
      'Aceptar',
    );
  }

  return (
    <View style={est.separado}>
      <View style={[estilos.fila, { gap: 8, marginBottom: 12, marginTop: 6 }]}>
        <Ionicons name="construct" size={22} color={colores.naranja} />
        <Text style={[estilos.titulo, { marginBottom: 0, fontSize: tam(20) }]} accessibilityRole="header">
          {t('Modo admin')}
        </Text>
      </View>

      <Seccion icono="stats-chart" titulo={t('Estadísticas de la app')}>
        {stats ? (
          <>
            <Text style={estilos.tarjetaTexto}>
              {t('Usuarios registrados:')} {usuarios.length}
            </Text>
            <Text style={estilos.tarjetaTexto}>
              {t('Parcelas en total:')} {stats.parcelas}
            </Text>
            <Text style={estilos.tarjetaTexto}>
              {t('Siembras en total:')} {stats.siembras}
            </Text>
            <Text style={estilos.tarjetaTexto}>
              {t('Kilos cosechados entre todos:')} {numero(stats.kilos)} kg
            </Text>
            <Text style={estilos.tarjetaTexto}>
              {t('Agua usada entre todos:')} {numero(stats.litros, 0)} L
            </Text>
          </>
        ) : (
          <Text style={estilos.tarjetaTexto}>{t('Cargando...')}</Text>
        )}
      </Seccion>

      <Seccion icono="people" titulo={t('Usuarios')} aviso={aviso('usuarios')}>
        {usuarios.map((u, i) => (
          <View key={u.id} style={[estilos.fila, { gap: 8, marginTop: 10 }]}>
            <View style={est.lleno}>
              <Text style={est.nombre}>
                {u.nombre} {u.id === usuario.id ? t('(tú)') : ''}
              </Text>
              <Text style={estilos.tarjetaTexto}>
                {u.proveedor === 'google' ? 'Google' : '@' + u.usuario} - {t(u.rol === 'admin' ? 'Admin' : 'Usuario')} -{' '}
                {stats ? stats.porUsuario[i] : 0} {t(stats && stats.porUsuario[i] === 1 ? 'parcela' : 'parcelas')}
              </Text>
            </View>
            {u.rol === 'admin' && admins === 1 ? null : (
              <Pressable
                accessibilityRole="button"
                style={est.chip}
                onPress={async () => {
                  const error = await cambiarRol(u.id, u.rol === 'admin' ? 'usuario' : 'admin');
                  avisar('usuarios', t(error || 'Rol cambiado'), !!error);
                }}
              >
                <Text style={est.chipTexto}>{t(u.rol === 'admin' ? 'Quitar admin' : 'Hacer admin')}</Text>
              </Pressable>
            )}
            {u.id !== usuario.id ? (
              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('Borrar usuario') + ' ' + u.usuario}
                onPress={() =>
                  confirmar(
                    t('¿Borrar a') + ' ' + u.usuario + ' ' + t('y todos sus datos?'),
                    async () => {
                      const error = await borrarUsuario(u.id);
                      avisar('usuarios', t(error || 'Usuario borrado'), !!error);
                    },
                    'Aceptar',
                  )
                }
              >
                <Ionicons name="trash-outline" size={20} color={colores.rojo} />
              </Pressable>
            ) : null}
          </View>
        ))}
      </Seccion>

      <Seccion icono="flask" titulo={t('Herramientas')} aviso={aviso('herramientas')}>
        <Text style={[estilos.tarjetaTexto, { marginBottom: 12 }]}>
          {t(
            'Carga un huerto de ejemplo con temporadas, parcelas, siembras, riegos y cosechas. Viene bien para enseñar la app.',
          )}
        </Text>
        <Pressable
          accessibilityRole="button"
          style={[estilos.botonSecundario, estilos.fila, { gap: 8 }]}
          onPress={() =>
            confirmar(
              t('Se sustituirán tus datos por los de ejemplo. ¿Continuar?'),
              () => {
                reemplazar(crearDatosEjemplo(hoy()));
                avisar('herramientas', t('Datos de ejemplo cargados'));
              },
              'Aceptar',
            )
          }
        >
          <Ionicons name="sparkles-outline" size={18} color={colores.texto} />
          <Text style={estilos.botonSecundarioTexto}>{t('Cargar datos de ejemplo')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[estilos.botonSecundario, estilos.fila, { gap: 8, marginTop: 10 }]}
          onPress={() =>
            confirmar(
              t('Se borrarán todos tus datos. ¿Continuar?'),
              () => {
                reemplazar(vacio);
                avisar('herramientas', t('Datos borrados'));
              },
              'Aceptar',
            )
          }
        >
          <Ionicons name="trash-outline" size={18} color={colores.rojo} />
          <Text style={[estilos.botonSecundarioTexto, { color: colores.rojo }]}>{t('Borrar mis datos')}</Text>
        </Pressable>
      </Seccion>

      <Seccion icono="pricetags" titulo={t('Precios de mercado (EUR/kg)')} aviso={aviso('precios')}>
        <Text style={[estilos.tarjetaTexto, { marginBottom: 8 }]}>
          {t('Se usan para calcular el beneficio de todos los usuarios.')}
        </Text>
        <Text style={[estilos.tarjetaTexto, { marginBottom: 8 }]}>
          {t(
            'Casi todos los cultivos de siempre llevan precio oficial: el mayorista de Mercamadrid o el de origen del Ministerio de Agricultura. Debajo de cada uno sale su fuente y su fecha. Los marcados como aproximado o estimado no son oficiales: cámbialos si sabes el tuyo.',
          )}
        </Text>
        {precios
          .slice()
          .sort((a, b) => a.cultivo.localeCompare(b.cultivo))
          .map((p) => (
            <View key={p.cultivo} style={[estilos.fila, { gap: 8, marginTop: 6 }]}>
              <View style={est.lleno}>
                <Text style={est.cultivo}>{nombreFicha(p.cultivo)}</Text>
                {textoOrigen(p.cultivo, p.precio) ? (
                  <Text style={est.detalle}>{textoOrigen(p.cultivo, p.precio)}</Text>
                ) : null}
              </View>
              <TextInput
                accessibilityLabel={t('Precio') + ' ' + nombreFicha(p.cultivo)}
                style={[estilos.input, { width: 90, minHeight: 38, textAlign: 'right' }]}
                value={p.precio}
                keyboardType="decimal-pad"
                onChangeText={(v) =>
                  setPrecios(precios.map((x) => (x.cultivo === p.cultivo ? { ...x, precio: v } : x)))
                }
              />
              <Pressable
                hitSlop={8}
                onPress={() => setPrecios(precios.filter((x) => x.cultivo !== p.cultivo))}
                accessibilityRole="button"
                accessibilityLabel={t('Quitar') + ' ' + nombreFicha(p.cultivo)}
              >
                <Ionicons name="close-circle-outline" size={22} color={colores.rojo} />
              </Pressable>
            </View>
          ))}
        <View style={[estilos.fila, { gap: 8, marginTop: 12 }]}>
          <TextInput
            accessibilityLabel={t('Nuevo cultivo')}
            style={[estilos.input, { flex: 1, minWidth: 0, minHeight: 38 }]}
            value={nuevoCultivo}
            onChangeText={setNuevoCultivo}
            placeholder={t('Nuevo cultivo')}
            placeholderTextColor={colores.gris}
          />
          <TextInput
            accessibilityLabel="EUR/kg"
            style={[estilos.input, { width: 90, minHeight: 38, textAlign: 'right' }]}
            value={nuevoPrecio}
            onChangeText={setNuevoPrecio}
            placeholder="EUR/kg"
            placeholderTextColor={colores.gris}
            keyboardType="decimal-pad"
          />
          <Pressable
            hitSlop={8}
            onPress={anadirCultivo}
            accessibilityRole="button"
            accessibilityLabel={t('Añadir cultivo')}
          >
            <Ionicons name="add-circle" size={26} color={colores.verde} />
          </Pressable>
        </View>

        <Text style={estilos.etiqueta}>{t('Precio del agua (EUR por m3)')}</Text>
        <TextInput
          accessibilityLabel={t('Precio del agua (EUR por m3)')}
          style={estilos.input}
          value={agua}
          onChangeText={setAgua}
          keyboardType="decimal-pad"
        />
        <Text style={estilos.etiqueta}>{t('Impuestos sobre el beneficio (%)')}</Text>
        <TextInput
          accessibilityLabel={t('Impuestos sobre el beneficio (%)')}
          style={estilos.input}
          value={impuestos}
          onChangeText={setImpuestos}
          keyboardType="decimal-pad"
        />

        <Pressable accessibilityRole="button" style={[estilos.boton, { marginTop: 16 }]} onPress={guardarPrecios}>
          <Text style={estilos.botonTexto}>{t('Guardar precios')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={est.vacio} onPress={restaurar}>
          <Text style={est.vacioTexto}>{t('Restaurar precios por defecto')}</Text>
        </Pressable>
      </Seccion>
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    separado: { marginTop: 6 },
    lleno: { flex: 1 },
    cultivo: { color: colores.texto },
    detalle: { fontSize: tam(12), color: colores.gris },
    vacio: { alignItems: 'center', marginTop: 12 },
    vacioTexto: { color: colores.gris },
    nombre: { color: colores.texto, fontWeight: '600' },
    chip: { borderWidth: 1, borderColor: colores.borde, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
    chipTexto: { fontSize: tam(12), color: colores.texto },
  }),
);
