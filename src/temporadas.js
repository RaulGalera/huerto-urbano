import { t } from './idioma';

function sumarDias(iso, n) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function epocas(anio) {
  return [
    {
      nombre: t('Primavera-verano') + ' ' + anio,
      inicio: anio + '-03-01',
      fin: anio + '-08-31',
    },
    {
      nombre: t('Otoño-invierno') + ' ' + anio + '-' + (anio + 1),
      inicio: anio + '-09-01',
      fin: sumarDias(anio + 1 + '-03-01', -1),
    },
  ];
}

export function temporadaPara(temporadas, fecha) {
  const anio = Number(fecha.slice(0, 4));
  const epoca = [anio - 1, anio].flatMap(epocas).find((e) => e.inicio <= fecha && fecha <= e.fin);
  const anteriores = temporadas.map((x) => x.fin).filter((fin) => fin && fin < fecha && fin >= epoca.inicio);
  const siguientes = temporadas.map((x) => x.inicio).filter((inicio) => inicio > fecha && inicio <= epoca.fin);
  return {
    ...epoca,
    inicio: anteriores.length ? sumarDias(anteriores.sort()[anteriores.length - 1], 1) : epoca.inicio,
    fin: siguientes.length ? sumarDias(siguientes.sort()[0], -1) : epoca.fin,
  };
}

export function proponerTemporada(temporadas, hoy) {
  const anio = Number(hoy.slice(0, 4));
  const libres = [anio - 1, anio, anio + 1, anio + 2].flatMap(epocas).filter((e) => e.fin >= hoy);
  for (const e of libres) {
    const chocan = temporadas.filter((x) => x.inicio <= e.fin && (x.fin || '9999-12-31') >= e.inicio);
    if (!chocan.length) return e;
    const ultima = chocan.map((x) => x.fin || '9999-12-31').sort()[chocan.length - 1];
    const quedaria = ultima < e.fin ? sumarDias(ultima, 1) : null;
    if (quedaria && quedaria <= hoy) return { ...e, inicio: quedaria };
  }
  return { nombre: '', inicio: '', fin: '' };
}
