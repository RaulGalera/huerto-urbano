import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '../componentes/Icono';
import ListaEditable from '../componentes/ListaEditable';
import { Plano, Sensores } from './aparte';
import { estadoHumedad, HUMEDAD_MINIMA, minimoDe, textoLectura, useIot } from '../iot';
import { hoy, useDatos } from '../datos';
import { colores, estilos, nivel, tam } from '../estilos';
import { leerNumero, numero } from '../util';
import { cultivosDe } from '../cultivos';
import { siembrasVivas } from '../vivas';
import { ultimaAgua } from '../avisos';
import { CAUDAL_MANGUERA, diasParaRegar, LITROS_GOTERO, LITROS_REGADERA, tieneGoteoAuto } from '../riego';
import { useRegar } from '../useRegar';
import { t } from '../idioma';
import Foto from '../componentes/Foto';
import { prepararFotos } from '../fotos';

export function estadoRiego(agua, cada = 3) {
  if (!agua) return { texto: t('Sin riegos'), ...nivel('mal') };
  const dias = agua.dias;
  if (agua.lluvia && dias <= 0) return { texto: t('Ha llovido hoy'), ...nivel('bien') };
  if (agua.lluvia && dias <= 2)
    return {
      texto: dias === 1 ? t('Llovió ayer') : t('Llovió hace') + ' ' + dias + ' ' + t('días'),
      ...nivel('bien'),
    };
  if (dias <= 0) return { texto: t('Regada hoy'), ...nivel('bien') };
  if (dias === 1) return { texto: t('Regada ayer'), ...nivel(dias < cada ? 'bien' : 'aviso') };
  if (dias === 2) return { texto: t('Regada hace 2 días'), ...nivel(dias < cada ? 'bien' : 'aviso') };
  return {
    texto: dias + ' ' + t('días sin riego'),
    ...nivel(dias < cada ? 'bien' : dias === cada ? 'aviso' : 'mal'),
  };
}

export default function Parcelas({ abrirNuevo, inicial, onIr }) {
  const { datos, subirFoto, quitarFoto, puedeCambiar } = useDatos();
  const { regar } = useRegar();
  const vivas = siembrasVivas(datos, hoy());
  const iot = useIot();
  const [verSensores, setVerSensores] = useState(false);
  const [verPlano, setVerPlano] = useState(false);

  function cultivos(id) {
    const lista = cultivosDe(vivas.filter((s) => s.parcelaId === id)).map((x) => x.texto);
    return lista.length ? t('Cultivos:') + ' ' + lista.join(', ') : '';
  }
  const campos = [
    { clave: 'nombre', etiqueta: t('Nombre'), tipo: 'texto', obligatorio: true, ejemplo: t('Ej: Bancal 1') },
    { clave: 'metros', etiqueta: t('Superficie (m2)'), tipo: 'numero', ejemplo: t('Largo por ancho. Ej: 3') },
    { clave: 'ubicacion', etiqueta: t('Ubicación'), tipo: 'texto', ejemplo: t('Ej: Terraza'), extra: true },
    {
      clave: 'aireLibre',
      etiqueta: t('Le cae la lluvia'),
      tipo: 'chips',
      defecto: 'si',
      opciones: [
        { valor: 'si', texto: t('Sí, al aire libre') },
        { valor: 'no', texto: t('No, está cubierta') },
      ],
    },
    {
      clave: 'caudal',
      raro: true,
      etiqueta: t('Caudal de la manguera (litros por minuto)'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + CAUDAL_MANGUERA,
    },
    {
      clave: 'regadera',
      raro: true,
      etiqueta: t('Litros de la regadera'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + LITROS_REGADERA,
    },
    {
      clave: 'goteros',
      raro: true,
      etiqueta: t('Número de goteros'),
      tipo: 'numero',
      ejemplo: t('Déjalo vacío si no tiene goteo'),
    },
    {
      clave: 'litrosGotero',
      raro: true,
      etiqueta: t('Litros por hora de cada gotero'),
      tipo: 'numero',
      ejemplo: t('Si no lo sabes, usamos') + ' ' + LITROS_GOTERO,
      visible: (v) => leerNumero(v.goteros) > 0,
    },
    {
      clave: 'goteoAuto',
      raro: true,
      etiqueta: t('Goteo automático (con programador)'),
      tipo: 'chips',
      defecto: 'no',
      visible: (v) => leerNumero(v.goteros) > 0,
      opciones: [
        { valor: 'no', texto: t('No') },
        { valor: 'si', texto: t('Sí, se apunta solo cada día') },
      ],
    },
    {
      clave: 'goteoMinutos',
      raro: true,
      etiqueta: t('Minutos de goteo al día'),
      tipo: 'numero',
      obligatorio: true,
      visible: (v) => leerNumero(v.goteros) > 0 && v.goteoAuto === 'si',
    },
    {
      clave: 'gastos',
      raro: true,
      etiqueta: t('Gastos de la parcela (EUR)'),
      tipo: 'numero',
      ejemplo: t('Alquiler, IBI, abono, semillas...'),
    },
    {
      clave: 'gastosCada',
      raro: true,
      etiqueta: t('¿Cada cuánto se pagan?'),
      tipo: 'chips',
      defecto: 'temporada',
      visible: (v) => String(v.gastos || '').trim() !== '',
      opciones: [
        { valor: 'temporada', texto: t('Por temporada') },
        { valor: 'mes', texto: t('Al mes') },
        { valor: 'anio', texto: t('Al año') },
        { valor: 'unico', texto: t('Pago único') },
      ],
    },
    {
      clave: 'gastosFecha',
      raro: true,
      etiqueta: t('Fecha del pago'),
      tipo: 'fecha',
      obligatorio: true,
      visible: (v) => String(v.gastos || '').trim() !== '' && v.gastosCada === 'unico',
    },
    {
      clave: 'impuestos',
      raro: true,
      etiqueta: t('Impuestos sobre las ventas (%)'),
      tipo: 'numero',
      ejemplo: t('Vacío: el general de la app. 0 si no paga'),
    },
    ...(iot.disponible
      ? [
          {
            clave: 'sensor',
            raro: true,
            etiqueta: t('ID del sensor de humedad (Tuya)'),
            tipo: 'texto',
            ejemplo: t('Opcional. En el modo demostración, cualquier nombre'),
          },
          {
            clave: 'valvula',
            raro: true,
            etiqueta: t('ID de la válvula de riego (Tuya)'),
            tipo: 'texto',
            ejemplo: t('Opcional'),
          },
          {
            clave: 'humedadMin',
            raro: true,
            etiqueta: t('Humedad mínima de la tierra (%)'),
            tipo: 'numero',
            ejemplo: t('Si no lo sabes, usamos') + ' ' + HUMEDAD_MINIMA,
            visible: (v) => Boolean(String(v.sensor || '').trim()),
          },
          {
            clave: 'riegoMinutos',
            raro: true,
            etiqueta: t('Minutos que se abre la válvula'),
            tipo: 'numero',
            ejemplo: t('Si no lo sabes, usamos') + ' 10',
            visible: (v) => Boolean(String(v.valvula || '').trim()),
          },
          {
            clave: 'riegoAuto',
            raro: true,
            etiqueta: t('Regar solo cuando la tierra esté seca'),
            tipo: 'chips',
            defecto: 'no',
            visible: (v) => Boolean(String(v.sensor || '').trim()) && Boolean(String(v.valvula || '').trim()),
            opciones: [
              { valor: 'no', texto: t('No, solo avisar') },
              { valor: 'si', texto: t('Sí, abrir la válvula') },
            ],
          },
        ]
      : []),
    { clave: 'fotos', etiqueta: t('Fotos de la parcela'), tipo: 'fotos', extra: true },
    { clave: 'notas', etiqueta: t('Notas'), tipo: 'largo', extra: true },
  ];

  function validarParcela(v) {
    const malo = ['sensor', 'valvula'].find((k) => !/^[A-Za-z0-9_-]{0,64}$/.test(String(v[k] || '').trim()));
    if (malo) return { clave: malo, texto: t('El ID del dispositivo solo puede tener letras, números, - y _') };
    const h = leerNumero(v.humedadMin);
    if (String(v.humedadMin || '').trim() && (h === null || h < 0 || h > 100))
      return { clave: 'humedadMin', texto: t('La humedad mínima tiene que estar entre 0 y 100') };
    const m = leerNumero(v.riegoMinutos);
    if (String(v.riegoMinutos || '').trim() && (m === null || m < 1 || m > 120))
      return { clave: 'riegoMinutos', texto: t('Los minutos de riego tienen que estar entre 1 y 120') };
    return null;
  }

  function datoParcela(p) {
    const lectura = iot.lecturas[p.id];
    const humedad = lectura ? estadoHumedad(lectura, minimoDe(p)) : null;
    if (humedad) return humedad;
    return tieneGoteoAuto(p)
      ? { texto: t('Goteo automático'), ...nivel('bien') }
      : estadoRiego(ultimaAgua(datos, p, hoy()), diasParaRegar(datos, p, hoy()) || 3);
  }

  function botonRegar(p) {
    const agua = ultimaAgua(datos, p, hoy());
    if (tieneGoteoAuto(p) || !puedeCambiar('riegos') || (agua && agua.dias <= 0)) return null;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Ya he regado') + ' ' + p.nombre}
        onPress={() => regar([p])}
        style={({ pressed }) => [
          estilos.fila,
          {
            gap: 8,
            minHeight: 44,
            justifyContent: 'center',
            borderRadius: 14,
            backgroundColor: colores.agua + '1f',
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <Ionicons name="water" size={18} color={colores.agua} />
        <Text style={{ color: colores.texto, fontWeight: '700', fontSize: tam(14) }}>{t('Ya he regado')}</Text>
      </Pressable>
    );
  }

  return (
    <>
      <ListaEditable
        renderAccion={botonRegar}
        abrirNuevo={abrirNuevo}
        inicial={inicial}
        onIr={onIr}
        tipo="parcelas"
        icono="grid"
        titulo={t('Parcelas')}
        textoNuevo={t('Nueva parcela')}
        tituloEditar={t('Editar parcela')}
        campos={campos}
        nuevo={() => ({ nombre: '', metros: '', ubicacion: '', aireLibre: 'si', gastos: '', notas: '' })}
        validar={validarParcela}
        accion={
          <View style={[estilos.fila, { gap: 4 }]}>
            {datos.parcelas.length ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setVerPlano(true)}
                style={[estilos.fila, { gap: 6, paddingVertical: 6, paddingHorizontal: 10, minHeight: 44 }]}
              >
                <Ionicons name="apps-outline" size={20} color={colores.verde} />
                <Text style={{ color: colores.verde, fontWeight: '600', fontSize: tam(14) }}>{t('Plano')}</Text>
              </Pressable>
            ) : null}
            {iot.disponible ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setVerSensores(true)}
                style={[estilos.fila, { gap: 6, paddingVertical: 6, paddingHorizontal: 10 }]}
              >
                <Ionicons name="hardware-chip-outline" size={20} color={colores.verde} />
                <Text style={{ color: colores.verde, fontWeight: '600', fontSize: tam(14) }}>{t('Sensores')}</Text>
              </Pressable>
            ) : null}
          </View>
        }
        preparar={(v) => {
          const p = { ...v };
          ['sensor', 'valvula'].forEach((k) => {
            if (typeof p[k] === 'string') p[k] = p[k].trim();
          });
          if (p.goteoAuto === 'si') {
            if (!p.goteoDesde) p.goteoDesde = hoy();
          } else {
            delete p.goteoDesde;
          }
          return prepararFotos(
            p,
            datos.parcelas.find((x) => x.id === p.id),
            { subirFoto, quitarFoto },
          );
        }}
        items={[...datos.parcelas].sort((a, b) => a.nombre.localeCompare(b.nombre))}
        renderTitulo={(p) => p.nombre}
        renderIcono={(p) =>
          p.fotos && p.fotos.length ? (
            <Foto id={p.fotos[0]} style={{ width: 64, height: 64, borderRadius: 10 }} />
          ) : null
        }
        renderTexto={(p) => [
          [
            p.metros !== '' && p.metros !== undefined
              ? numero(p.metros, Number.isInteger(p.metros) ? 0 : 1) + ' m2'
              : '',
            p.ubicacion,
          ]
            .filter(Boolean)
            .join(' - '),
          cultivos(p.id),
          textoLectura(iot.lecturas[p.id]),
        ]}
        renderDato={datoParcela}
        avisoBorrar={t('Se borrarán también sus siembras, riegos y cosechas. ¿Continuar?')}
      />
      {verSensores ? <Sensores iot={iot} onCerrar={() => setVerSensores(false)} /> : null}
      {verPlano ? <Plano onCerrar={() => setVerPlano(false)} onIr={onIr} /> : null}
    </>
  );
}
