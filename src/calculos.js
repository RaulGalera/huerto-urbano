import { precioDe } from './precios';
import { litrosDe } from './riego';

function num(v) {
  const n = Number(String(v === undefined || v === null ? '' : v).replace(',', '.'));
  return isNaN(n) ? 0 : n;
}

function diasDe(temporada) {
  if (!temporada.fin) return 0;
  return (
    Math.round((new Date(temporada.fin + 'T00:00:00Z') - new Date(temporada.inicio + 'T00:00:00Z')) / 86400000) + 1
  );
}

export function gastosEnTemporada(parcela, temporada) {
  const importe = num(parcela.gastos);
  if (!importe) return 0;
  const cada = parcela.gastosCada || 'temporada';
  if (cada === 'mes') return (importe * diasDe(temporada) * 12) / 365;
  if (cada === 'anio') return (importe * diasDe(temporada)) / 365;
  if (cada === 'unico')
    return parcela.gastosFecha && parcela.gastosFecha >= temporada.inicio && parcela.gastosFecha <= temporada.fin
      ? importe
      : 0;
  return importe;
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
    sinPrecio: [],
  };
  if (!temporada) return vacio;

  const siembras = datos.siembras.filter((s) => s.temporadaId === temporada.id);
  const riegos = datos.riegos.filter((r) => r.fecha >= temporada.inicio && r.fecha <= temporada.fin);
  const parcelasUsadas = new Set(siembras.map((s) => s.parcelaId));
  riegos.forEach((r) => parcelasUsadas.add(r.parcelaId));
  const sinPrecio = new Set();

  const porParcela = datos.parcelas
    .filter((p) => parcelasUsadas.has(p.id))
    .map((p) => {
      let ventas = 0;
      let ahorro = 0;
      siembras
        .filter((s) => s.parcelaId === p.id)
        .forEach((s) => {
          const mercado = precioDe(config, s.cultivo);
          datos.cosechas
            .filter((c) => c.siembraId === s.id)
            .forEach((c) => {
              const kilos = num(c.kilos);
              if (!kilos) return;
              const venta = c.destino === 'venta';
              const precio =
                venta && c.precioVenta !== undefined && c.precioVenta !== '' ? num(c.precioVenta) : mercado;
              if (precio === null) {
                sinPrecio.add(s.cultivo.trim());
                return;
              }
              if (venta) ventas += kilos * precio;
              else ahorro += kilos * precio;
            });
        });
      const litros = riegos.filter((r) => r.parcelaId === p.id).reduce((a, r) => a + litrosDe(r, datos.parcelas), 0);
      const agua = (litros / 1000) * num(config.precioAgua);
      const gastos = gastosEnTemporada(p, temporada);
      const ingresos = ventas + ahorro;
      const costesVenta = ingresos > 0 ? ((agua + gastos) * ventas) / ingresos : 0;
      const base = ventas - costesVenta;
      const porcentaje = p.impuestos !== undefined && p.impuestos !== '' ? num(p.impuestos) : num(config.impuestos);
      const impuestos = base > 0 ? (base * porcentaje) / 100 : 0;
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
    sinPrecio: [...sinPrecio],
  };
}

export function euros(n) {
  const v = Number(n) || 0;
  return (v < 0 ? '-' : '') + Math.abs(v).toFixed(2).replace('.', ',') + ' EUR';
}
