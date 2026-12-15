import { sumaLitros } from './riego';

export const ODS = [
  {
    numero: 2,
    color: '#8a6322',
    titulo: 'Hambre cero',
    meta: 'Meta 2.4: agricultura sostenible',
    texto:
      'Te ayuda a cultivar tus propios alimentos: calendario de siembra, guía para principiantes y aviso de cuándo cosechar.',
  },
  {
    numero: 6,
    color: '#1b6f94',
    titulo: 'Agua limpia y saneamiento',
    meta: 'Meta 6.4: usar el agua con eficiencia',
    texto:
      'Apunta los litros de cada riego, calcula los litros por metro cuadrado y solo avisa de regar cuando hace falta según el cultivo, la época y la lluvia.',
  },
  {
    numero: 11,
    color: '#a3570c',
    titulo: 'Ciudades y comunidades sostenibles',
    meta: 'Meta 11.7: zonas verdes en la ciudad',
    texto: 'Pensada para bancales, macetas y mesas de cultivo en terrazas, balcones y huertos urbanos.',
  },
  {
    numero: 12,
    color: '#86651a',
    titulo: 'Producción y consumo responsables',
    meta: 'Meta 12.3: menos desperdicio de comida',
    texto:
      'Ves lo que cosechas y lo que gastas, separas el consumo propio de la venta y planificas para no sembrar de más.',
  },
  {
    numero: 13,
    color: '#3f7e44',
    titulo: 'Acción por el clima',
    meta: 'Meta 13.3: educación sobre el clima',
    texto: 'Comida de kilómetro cero, sin transporte ni envases, y consejos de cultivo según el tiempo y la temporada.',
  },
  {
    numero: 10,
    color: '#c2185b',
    titulo: 'Reducción de las desigualdades',
    meta: 'Meta 10.2: inclusión de todas las personas',
    texto:
      'Modo sencillo para personas mayores, letra grande, uso completo con teclado y lector de pantalla (WCAG 2.2 AA), gratis y sin anuncios.',
  },
];

export function impacto(datos) {
  const kilos = datos.cosechas.reduce((a, c) => a + (Number(c.kilos) || 0), 0);
  const propios = datos.cosechas.filter((c) => c.destino !== 'venta').reduce((a, c) => a + (Number(c.kilos) || 0), 0);
  const metros = datos.parcelas.reduce((a, p) => a + (Number(p.metros) || 0), 0);
  const litros = sumaLitros(datos.riegos, datos.parcelas);
  return {
    kilos,
    propios,
    metros,
    litros,
    litrosPorKilo: kilos > 0 ? litros / kilos : null,
  };
}
