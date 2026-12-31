import { useEffect, useEffectEvent, useState } from 'react';
import { useCuenta } from './cuenta';
import { nivel } from './estilos';
import { t, tError } from './idioma';
import { numero } from './util';

export const HUMEDAD_MINIMA = 30;

export const REGIONES_TUYA = [
  { id: 'eu', texto: 'Europa central' },
  { id: 'eu-w', texto: 'Europa occidental' },
  { id: 'us', texto: 'EE. UU. oeste' },
  { id: 'us-e', texto: 'EE. UU. este' },
  { id: 'cn', texto: 'China' },
  { id: 'in', texto: 'India' },
];

export function tieneDispositivos(parcela) {
  return Boolean(parcela && (parcela.sensor || parcela.valvula));
}

export function minimoDe(parcela) {
  const n = Number(parcela && parcela.humedadMin);
  return parcela && parcela.humedadMin !== undefined && parcela.humedadMin !== '' && !isNaN(n) ? n : HUMEDAD_MINIMA;
}

export function textoLectura(l) {
  if (!l) return '';
  const partes = [];
  if (typeof l.humedad === 'number') partes.push(numero(l.humedad, 0) + ' % ' + t('humedad'));
  if (typeof l.temperatura === 'number') partes.push(numero(l.temperatura, 1) + ' °C');
  if (typeof l.bateria === 'number') partes.push(t('batería') + ' ' + numero(l.bateria, 0) + ' %');
  return partes.join(' · ');
}

export function estadoHumedad(l, minimo = HUMEDAD_MINIMA) {
  if (!l) return null;
  if (l.error) return { texto: t('Sensor sin conexión'), ...nivel('mal') };
  if (l.valvula === 'abierta') return { texto: t('Regando'), color: nivel('bien').color, icono: 'water' };
  if (typeof l.humedad !== 'number') return null;
  const texto = numero(l.humedad, 0) + ' % ' + t('humedad');
  if (l.humedad < minimo) return { texto: t('Tierra seca') + ': ' + texto, ...nivel('mal') };
  if (l.humedad < minimo + 10) return { texto, ...nivel('aviso') };
  return { texto, ...nivel('bien') };
}

export function haceCuanto(fecha, ahora = Date.now()) {
  const min = Math.round((ahora - Date.parse(fecha)) / 60000);
  if (isNaN(min)) return '';
  if (min < 1) return t('ahora mismo');
  const hace = (x) => t('hace {x}').replace('{x}', x);
  if (min < 60) return hace(min + ' min');
  const h = Math.round(min / 60);
  if (h < 48) return hace(h + ' h');
  return hace(Math.round(h / 24) + ' ' + t('días'));
}

export function useIot() {
  const cuenta = useCuenta();
  const nube = cuenta && cuenta.nube;
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function hacer(accion) {
    if (!nube) return null;
    setOcupado(true);
    setError('');
    try {
      return await accion();
    } catch (e) {
      setError((e && tError(e.message)) || t('No se ha podido conectar'));
      return null;
    } finally {
      setOcupado(false);
    }
  }

  const cargar = useEffectEvent(() => {
    hacer(async () => setInfo(await nube.api('GET', '/iot')));
  });

  useEffect(() => {
    cargar();
  }, [nube]);

  return {
    disponible: Boolean(nube),
    info,
    error,
    ocupado,
    lecturas: (info && info.lecturas) || {},
    recargar: () => hacer(async () => setInfo(await nube.api('GET', '/iot'))),
    leer: () => hacer(async () => setInfo(await nube.api('POST', '/iot/leer'))),
    conectar: (cuerpo) =>
      hacer(async () => {
        const r = await nube.api('PUT', '/iot', cuerpo);
        setInfo(r);
        return r;
      }),
    desconectar: () =>
      hacer(async () => {
        await nube.api('DELETE', '/iot');
        setInfo(await nube.api('GET', '/iot'));
        return true;
      }),
    regar: (parcelaId, minutos) =>
      hacer(async () => {
        const r = await nube.api('POST', '/iot/regar/' + parcelaId, minutos ? { minutos } : {});
        setInfo(await nube.api('POST', '/iot/leer'));
        return r.riego;
      }),
    cerrar: (parcelaId) =>
      hacer(async () => {
        await nube.api('POST', '/iot/cerrar/' + parcelaId);
        setInfo(await nube.api('POST', '/iot/leer'));
        return true;
      }),
  };
}
