import { claveComun } from './cultivos';
import { precioDe } from './precios';
import { litrosDe } from './riego';
import { delGrupo } from './indice';
import { t } from './idioma';
import { enTemporada, finDe, leerNumero, numero } from './util';

export const REPARTO = 'El agua y los gastos de cada parcela se reparten a partes iguales entre sus siembras.';

function num(v) {
  return leerNumero(v) || 0;
}

function diasDe(temporada) {
  return (
    Math.round((new Date(finDe(temporada) + 'T00:00:00Z') - new Date(temporada.inicio + 'T00:00:00Z')) / 86400000) + 1
  );
}

function temporadaDelPago(fecha, temporadas) {
  const orden = [...temporadas].sort((a, b) => a.inicio.localeCompare(b.inicio));
  return orden.find((x) => enTemporada(fecha, x)) || orden.find((x) => x.inicio > fecha);
}

export function gastosEnTemporada(parcela, temporada, temporadas = [temporada]) {
  const importe = num(parcela.gastos);
  if (!importe) return 0;
  const cada = parcela.gastosCada || 'temporada';
  if (cada === 'mes') return (importe * diasDe(temporada) * 12) / 365;
  if (cada === 'anio') return (importe * diasDe(temporada)) / 365;
  if (cada === 'unico') {
    const suya = parcela.gastosFecha && temporadaDelPago(parcela.gastosFecha, temporadas);
    return suya && suya.id === temporada.id ? importe : 0;
  }
  return importe;
}

function agruparPorCultivo(filas) {
  const grupos = {};
  filas.forEach(({ cultivo, ...importes }) => {
    const clave = claveComun(cultivo);
    if (!grupos[clave]) grupos[clave] = { clave, nombre: cultivo.trim(), ingresos: 0, costes: 0, impuestos: 0 };
    const g = grupos[clave];
    g.ingresos += importes.ingresos;
    g.costes += importes.costes;
    g.impuestos += importes.impuestos;
  });
  return Object.values(grupos)
    .map((g) => ({ ...g, beneficio: g.ingresos - g.costes - g.impuestos }))
    .sort((a, b) => b.beneficio - a.beneficio);
}

export function calcularBeneficio(datos, config, temporada) {
  const vacio = {
    ingresos: 0,
    ventas: 0,
    ahorro: 0,
    agua: 0,
    litros: 0,
    gastos: 0,
    impuestos: 0,
    bruto: 0,
    beneficio: 0,
    porParcela: [],
    porCultivo: [],
    sinSiembras: 0,
    sinLitros: 0,
    sinPrecio: [],
  };
  if (!temporada) return vacio;

  const siembras = datos.siembras.filter((s) => s.temporadaId === temporada.id);
  const riegos = datos.riegos.filter((r) => enTemporada(r.fecha, temporada));
  const parcelasUsadas = new Set(siembras.map((s) => s.parcelaId));
  riegos.forEach((r) => parcelasUsadas.add(r.parcelaId));
  datos.parcelas
    .filter((p) => p.gastosCada === 'unico' && gastosEnTemporada(p, temporada, datos.temporadas) > 0)
    .forEach((p) => parcelasUsadas.add(p.id));
  const sinPrecio = new Set();
  const filasCultivo = [];
  let sinSiembras = 0;

  const porParcela = datos.parcelas
    .filter((p) => parcelasUsadas.has(p.id))
    .map((p) => {
      let ventas = 0;
      let ahorro = 0;
      const ganado = delGrupo(siembras, 'parcelaId', p.id).map((s) => {
        const suma = { cultivo: s.cultivo, ventas: 0, ahorro: 0 };
        const mercado = precioDe(config, s.cultivo);
        delGrupo(datos.cosechas, 'siembraId', s.id).forEach((c) => {
          const kilos = num(c.kilos);
          if (!kilos) return;
          const venta = c.destino === 'venta';
          const precio = venta && c.precioVenta !== undefined && c.precioVenta !== '' ? num(c.precioVenta) : mercado;
          if (precio === null) {
            sinPrecio.add(s.cultivo.trim());
            return;
          }
          suma[venta ? 'ventas' : 'ahorro'] += kilos * precio;
        });
        ventas += suma.ventas;
        ahorro += suma.ahorro;
        return suma;
      });
      const litros = delGrupo(riegos, 'parcelaId', p.id).reduce((a, r) => a + litrosDe(r, datos.parcelas), 0);
      const agua = (litros / 1000) * num(config.precioAgua);
      const gastos = gastosEnTemporada(p, temporada, datos.temporadas);
      const ingresos = ventas + ahorro;
      const costesVenta = ingresos > 0 ? ((agua + gastos) * ventas) / ingresos : 0;
      const base = ventas - costesVenta;
      const porcentaje = p.impuestos !== undefined && p.impuestos !== '' ? num(p.impuestos) : num(config.impuestos);
      const impuestos = base > 0 ? (base * porcentaje) / 100 : 0;
      ganado.forEach((g) =>
        filasCultivo.push({
          cultivo: g.cultivo,
          ingresos: g.ventas + g.ahorro,
          costes: (agua + gastos) / ganado.length,
          impuestos: ventas > 0 ? (impuestos * g.ventas) / ventas : 0,
        }),
      );
      if (!ganado.length) sinSiembras += agua + gastos;
      return {
        parcela: p,
        ingresos,
        ventas,
        ahorro,
        litros,
        agua,
        gastos,
        impuestos,
        beneficio: ingresos - agua - gastos - impuestos,
      };
    });

  const sumar = (campo) => porParcela.reduce((a, x) => a + x[campo], 0);
  const ventas = sumar('ventas');
  const ahorro = sumar('ahorro');
  const ingresos = ventas + ahorro;
  const agua = sumar('agua');
  const litros = sumar('litros');
  const gastos = sumar('gastos');
  const bruto = ingresos - agua - gastos;
  const impuestos = sumar('impuestos');

  return {
    ingresos,
    ventas,
    ahorro,
    agua,
    litros,
    gastos,
    impuestos,
    bruto,
    beneficio: bruto - impuestos,
    porParcela,
    porCultivo: agruparPorCultivo(filasCultivo),
    sinSiembras,
    sinLitros: riegos.filter((r) => !litrosDe(r, datos.parcelas)).length,
    sinPrecio: [...sinPrecio],
  };
}

export function textoSinLitros(n) {
  if (!n) return '';
  return n + ' ' + t(n === 1 ? 'riego sin litros apuntados no cuenta' : 'riegos sin litros apuntados no cuentan') + '.';
}

export function euros(n) {
  const v = Number(n) || 0;
  const cifra = numero(Math.abs(v), 2);
  return (v < 0 && /[1-9]/.test(cifra) ? '-' : '') + cifra + ' EUR';
}
