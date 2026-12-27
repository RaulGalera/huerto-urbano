import { metrosPorPlanta } from './cantidades';
import { epocaSiembra, zonaDe } from './clima';
import { claveCultivoCatalogo } from './consejos';
import { cultivos } from './cultivos';
import { leerNumero } from './util';
import { siembrasVivas } from './vivas';

export function planoASiembras(datos, parcela, plano, fecha) {
  const casillas = new Map();
  plano.celdas.forEach((c) => {
    const clave = c && claveCultivoCatalogo(c);
    if (clave) casillas.set(clave, (casillas.get(clave) || 0) + 1);
  });
  const puestas = new Set(
    siembrasVivas(datos, fecha)
      .filter((s) => s.parcelaId === parcela.id)
      .map((s) => claveCultivoCatalogo(s.cultivo)),
  );
  const metrosCasilla = (leerNumero(parcela.metros) || 0) / plano.celdas.length;
  const zona = zonaDe(datos.ajustes);
  return [...casillas].map(([clave, cuantas]) => ({
    clave,
    casillas: cuantas,
    plantas: metrosCasilla ? Math.max(1, Math.round((cuantas * metrosCasilla) / metrosPorPlanta(clave))) : null,
    sembrado: puestas.has(clave),
    epoca: epocaSiembra(cultivos[clave], fecha, zona),
  }));
}
