# Huerto Urbano y los Objetivos de Desarrollo Sostenible

Los Objetivos de Desarrollo Sostenible (ODS) son los 17 objetivos de la Agenda 2030 de la ONU. Esta página explica cuáles cumple Huerto Urbano, con qué meta concreta y qué parte de la app lo hace. Lo mismo se ve dentro de la app en Más > Huerto Urbano y los ODS (o en Mi cuenta en el modo completo), junto con lo que aporta el huerto de cada usuario.

## Resumen

| ODS | Meta | Cómo lo cumple la app |
| --- | --- | --- |
| 2. Hambre cero | 2.4 Prácticas agrícolas sostenibles | Calendario de siembra por mes, guía de cultivos para principiantes, fecha de cosecha estimada, rotación de cultivos y plantas amigas. Ayuda a cultivar comida propia en poco espacio. |
| 6. Agua limpia y saneamiento | 6.4 Uso eficiente del agua | Litros de cada riego (también calculados con minutos de manguera, regaderas o goteo), litros por m2 de cada parcela, avisos de riego solo cuando hace falta según el cultivo y la época, la lluvia de 5 mm o más cuenta como riego, sensores de humedad y riego automático opcional. |
| 10. Reducción de las desigualdades | 10.2 Inclusión de todas las personas | Modo sencillo para personas mayores, texto grande, accesibilidad WCAG 2.2 AA con teclado y lector de pantalla, español e inglés, gratis y sin anuncios. |
| 11. Ciudades y comunidades sostenibles | 11.7 Zonas verdes en la ciudad | Pensada para bancales, macetas y mesas de cultivo en terrazas, balcones y huertos municipales. Plano del huerto para aprovechar el espacio. |
| 12. Producción y consumo responsables | 12.3 Menos desperdicio de comida | Kilos cosechados por cultivo, consumo propio separado de la venta, beneficio por temporada y comparación con la anterior para no sembrar de más. |
| 13. Acción por el clima | 13.3 Educación sobre el clima | Comida de kilómetro cero, sin transporte ni envases. Previsión del tiempo con consejos de riego por lluvia, calor o helada. |

## Indicadores dentro de la app

La pantalla de los ODS calcula con los datos del usuario (`src/ods.js`, función `impacto`):

- Kilos de comida de kilómetro cero: kilos cosechados que no se han vendido.
- Metros cuadrados de zona verde: suma de los metros de todas las parcelas.
- Litros de agua por kilo cosechado: agua total de los riegos dividida entre los kilos cosechados. Sirve para ver si se riega de más.

## Para la memoria y la defensa

- Problema: la gente que cultiva en la ciudad no apunta lo que hace y riega a ojo.
- Solución: una app sencilla que guía al principiante y mide el agua y la cosecha.
- Impacto: menos agua desperdiciada (ODS 6), más comida local (ODS 2, 12 y 13), más verde en la ciudad (ODS 11) y una app que puede usar cualquiera (ODS 10).

## Fuentes

- Naciones Unidas, Objetivos de Desarrollo Sostenible: https://www.un.org/sustainabledevelopment/es/objetivos-de-desarrollo-sostenible/
- Metas de cada ODS (Agenda 2030 en España): https://www.agenda2030.gob.es/objetivos/home.htm
