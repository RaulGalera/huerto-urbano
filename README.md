<p align="center">
  <img src="assets/icon.png" width="110" alt="Icono de Huerto Urbano" />
</p>

<h1 align="center">Huerto Urbano</h1>

<p align="center">
  Parcelas, siembras, riegos y cosechas de tu huerto, organizadas por temporadas y con el beneficio de cada una.
</p>

<p align="center">
  <a href="https://github.com/RaulGalera/huerto-urbano/actions/workflows/tests.yml"><img src="https://github.com/RaulGalera/huerto-urbano/actions/workflows/tests.yml/badge.svg" alt="Tests" /></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FRaulGalera%2Fhuerto-urbano%2Fbadges%2Fcobertura.json" alt="Cobertura de tests" />
  <a href="https://github.com/RaulGalera/huerto-urbano/releases/latest"><img src="https://img.shields.io/github/v/release/RaulGalera/huerto-urbano?color=2D6A4F&label=versi%C3%B3n" alt="Última versión" /></a>
  <img src="https://img.shields.io/badge/Expo_SDK-58-000020" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React_Native-0.88-61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/plataformas-Android_|_iOS_|_Web_|_Windows-2D6A4F" alt="Plataformas" />
  <img src="https://img.shields.io/badge/idiomas-ES_|_EN-informational" alt="Idiomas" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-lightgrey" alt="Licencia MIT" /></a>
</p>

<p align="center">
  <a href="https://github.com/RaulGalera/huerto-urbano/releases/latest"><b>Descargar APK o instalador de Windows</b></a>
  ·
  <a href="#prueba-rápida">Prueba rápida</a>
  ·
  <a href="#capturas">Capturas</a>
</p>

<p align="center">
  <img src="docs/capturas/inicio.png" width="230" alt="Pantalla de inicio" />
  <img src="docs/capturas/ods.png" width="230" alt="Huerto Urbano y los ODS" />
  <img src="docs/capturas/oscuro.png" width="230" alt="Modo oscuro" />
</p>

## Qué es

Proyecto final de 2 DAM. Hecha con React Native y Expo: un solo código para Android, iOS, web y un programa de escritorio para Windows.

Quien tiene un huerto en una terraza, un patio o un huerto municipal suele apuntarlo todo en una libreta o no apuntarlo: cuándo riega, qué plantó en cada bancal la temporada pasada o si de verdad le sale a cuenta. Huerto Urbano junta todo eso en el móvil, avisa cuando toca regar (y no avisa si ya ha llovido), da consejos al sembrar y calcula cuánto has ganado con precios reales de mercado.

## Índice

- [Qué es](#qué-es)
- [Prueba rápida](#prueba-rápida)
- [Funcionalidades](#funcionalidades)
- [Capturas](#capturas)
- [Fuentes de datos](#fuentes-de-datos)
- [Tecnologías](#tecnologías)
- [Puesta en marcha](#puesta-en-marcha)
- [Scripts](#scripts)
- [Tests](#tests)
- [Versiones, APK y Windows](#versiones-apk-y-windows)
- [Arquitectura](#arquitectura)
- [Modelo de datos](#modelo-de-datos)
- [Cálculo del beneficio](#cálculo-del-beneficio)
- [Idiomas](#idiomas)
- [Privacidad, ley y accesibilidad](#privacidad-ley-y-accesibilidad)
- [Objetivos de Desarrollo Sostenible](#objetivos-de-desarrollo-sostenible)
- [Seguridad](#seguridad)
- [Hoja de ruta](#hoja-de-ruta)
- [Convenciones del proyecto](#convenciones-del-proyecto)

## Prueba rápida

1. Arranca la app (ver [Puesta en marcha](#puesta-en-marcha)).
2. En modo local (sin `.env`) entra con el usuario `admin` y la contraseña `admin123`. Con la nube, el admin se crea en Cognito (ver [backend/README.md](backend/README.md)).
3. En Mi cuenta pulsa "Cargar datos de ejemplo": se crea un huerto con dos temporadas, cuatro parcelas, siembras, riegos y cosechas.

## Funcionalidades

Gestión del huerto

- Temporadas con fecha de inicio y fin. Se crean solas al sembrar, y en el modo completo se pueden cambiar en Más > Temporadas. Cada temporada muestra sus siembras, kilos y beneficio.
- Fotos: foto de perfil y hasta 6 fotos por parcela, siembra o cosecha, desde la galería o con la cámara del móvil. Se reducen a 1000 px antes de subirlas (unos 50 KB cada una).
- Parcelas con superficie, ubicación, gastos (por temporada, al mes, al año o pago único), caudal de la manguera, litros de la regadera, goteros y estado del riego.
- Goteo automático: si la parcela tiene programador, el riego de cada día se apunta solo con los minutos de goteo.
- Sensores IoT opcionales con Tuya Cloud: humedad y temperatura de cada parcela, aviso de tierra seca, abrir la válvula desde la app y riego automático cuando la humedad baja del mínimo. Tiene modo demostración para probarlo sin hardware.
- Siembras con cultivo, variedad, parcela, temporada, fecha y cantidad. Fecha de cosecha estimada según el cultivo, y con lo que tardó de verdad en tu huerto cuando ya hay dos cosechas o más (la mediana de los días hasta la primera cosecha, `src/tiemposPropios.js`).
- Al sembrar avisa de la rotación de cultivos (si en esa parcela hubo la misma familia la temporada anterior) y de las plantas amigas y enemigas que ya hay en la parcela.
- Semilla o plantel: en tomate, pimiento, berenjena, cebolla, coles y otros cultivos de semillero se puede decir qué se ha puesto, y la fecha de cosecha cuenta ese tiempo. Lo que tarda en tu huerto se aprende por separado.
- Dónde sembrar: al elegir el cultivo, en el modo completo se recomiendan hasta tres parcelas con el motivo (rotación, compañías y sitio libre) y se elige con un toque. Son reglas fijas (`src/dondeSembrar.js`), sin IA.
- Riegos con método (manguera, regadera o goteo). No hace falta saber los litros: se ponen los minutos de manguera o goteo o el número de regaderas y la app los calcula con los datos de la parcela. Si llueve 5 mm o más cuenta como riego en las parcelas al aire libre.
- Cosechas con kilos por siembra, para consumo propio o para venta (con su precio de venta).
- Cuánto aguanta cada cosecha: hasta qué día conviene gastarla y, en la guía, dónde guardarla y cómo congelarla.
- Plagas y tratamientos por parcela o planta: qué se ha visto, qué se le ha echado y si funcionó, con filtro por resultado.
- ¿Qué le pasa a mi planta?: se marcan los síntomas y salen los problemas que encajan de una lista de 18, con cómo comprobarlo, qué hacer y cómo evitarlo. Son reglas fijas (`src/problemas.js`), sin IA. Si ya lo has tenido, dice qué tratamiento te funcionó y cuál no.
- Plagas que se quedan en la tierra: si en una parcela hubo nematodos, escarabajo de la patata o, para cebollas y ajos, mildiu en los últimos tres años, avisa al sembrar y no la recomienda. Los tres años son una estimación.
- Calendario y cantidades, en una sola pantalla. El calendario enseña tus siembras en una línea del tiempo, los próximos meses sin cosecha con lo que se puede sembrar a tiempo para llenarlos, y los meses de siembra y cosecha de cada cultivo según el clima.
- ¿Cuánto siembro?, en esa misma pantalla: plantas, metros y kilos orientativos de 31 cultivos según las personas de casa, comparados con el sitio libre de las parcelas.
- Comparación de variedades: kilos por planta, días hasta la primera cosecha y problemas de cada variedad de un mismo cultivo, con todas las temporadas (`src/compararVariedades.js`).
- Plano del huerto: cada parcela es una cuadrícula en la que se colocan los cultivos, con aviso de los que se llevan mal si quedan juntos.
- Del plano a las siembras: en el modo completo, desde el plano se despliegan sus cultivos con las plantas que caben, y se apuntan como siembra con un toque si es la época y no están ya sembrados.
- Rellenar el plano con reglas fijas: época, rotación, buenas y malas compañías y las semillas que tienes. No usa IA.
- Mis semillas: qué sobres hay en casa, cuántas quedan, cuáles se pueden sembrar ya y cuáles caducan pronto. Al sembrar, desde cualquier sitio, se elige el sobre y se descuentan.
- Repetir siembras: se copian las de otra temporada, cambiando de parcela para respetar la rotación.
- Diario del huerto: lo que ha pasado día a día, con fotos y notas, por parcela, y lo que había hace un año por estas fechas. Se hace con lo ya apuntado, sin guardar nada más.
- Logros dentro del diario: 12 metas que se calculan con lo apuntado (`src/logros.js`), sin guardar nada ni mandar avisos.
- Etiquetas con código QR para cada parcela: se imprimen desde la web y, al escanearlas con la cámara del móvil, abren la ficha de esa parcela con el último riego, las plantas y los botones para apuntar. El código solo lleva la dirección de la web y el identificador de la parcela; para ver algo hay que entrar con la cuenta. En el móvil y en el programa de Windows salen si `EXPO_PUBLIC_WEB_URL` tiene la dirección de la web.
- Buscador en todas las listas (sin distinguir mayúsculas ni tildes) y panel de filtros combinables por temporada, parcela, verdura y método de riego, con los filtros activos visibles y fáciles de quitar.

Diseño

- Estilo propio inspirado en las apps de huerto más usadas (Seedtime, GrowVeg, Planter, Gardenize): paleta de verde bosque y crema con acentos terracota, miel y agua, títulos con la letra Fraunces y tarjetas redondeadas con sombra suave.
- Inicio con un paisaje de huerto que cambia con la estación, el tiempo y la hora, con tus plantas creciendo en él. La cabecera enseña la fecha, la racha de días cuidando el huerto y la temporada, y botones grandes de colores para Regar, Sembrar, Cosechar y la Guía.
- Cada tarjeta de las listas lleva su icono y los datos en etiquetas de color. La barra de pestañas marca la pestaña activa con una píldora y en PC el menú lateral es verde oscuro.
- Modo claro y oscuro con todos los contrastes por encima de 4,5:1, comprobados con tests y con axe-core.

Pantalla de inicio

- Aviso de las parcelas que toca regar según lo que piden sus cultivos y la época del año, con botón "Ya he regado".
- Tiempo de los próximos 3 días con Open-Meteo y consejo de riego (lluvia, calor o helada).
- Calendario del huerto: siembras listas para cosechar, próximas cosechas y qué sembrar este mes.
- Gráficas: kilos por cultivo y por mes, agua por parcela (con litros por m2) y por mes, con el total y lo que cuesta el agua, y beneficio por temporada.
- Beneficio de la temporada, total, por parcela y por cultivo, descargable en PDF.
- Frente a la temporada anterior: siembras, kilos, agua y beneficio comparados con la temporada anterior, con el cambio en porcentaje.

Cuentas

- Probar sin cuenta: se usa la app sin registrarse, con los datos solo en el dispositivo. Al crear la cuenta se puede llevar todo lo apuntado, también las fotos.
- Registro e inicio de sesión con usuario y contraseña, o con Google cuando la nube lo tiene activado. Cada usuario ve solo sus datos.
- Modo sencillo por defecto, pensado para personas mayores: menos pestañas, letra y botones grandes. El modo completo enseña todo.
- Guía de bienvenida de tres pasos la primera vez que se entra.
- Idioma elegible antes de entrar (español por defecto o inglés) y cambiable después.
- Modo oscuro: como el móvil, claro u oscuro.
- Tamaño del texto: normal, grande o muy grande, para toda la app.
- Avisos de riego en el móvil: si una parcela lleva más días sin regar de lo que piden sus cultivos te llega una notificación a las 9:00. Al empezar el mes también llega un aviso con lo que ya se puede sembrar en tu clima. Se activan en Mi cuenta y tienen un botón para probarlos.
- Mi cuenta: cambiar nombre, foto, contraseña, idioma, modo, apariencia, tamaño del texto, avisos y ubicación, privacidad y borrar la cuenta.
- Si cambian los textos legales, la app los vuelve a pedir aceptar al entrar.
- Huerto compartido (con cuenta en la nube): en Más > Huerto compartido se crea un código de invitación de 7 días para que otras personas entren en tu huerto, por ejemplo en un huerto comunitario. Los miembros ven las parcelas y temporadas y apuntan riegos, siembras, cosechas y plagas; el dueño puede sacarlos y ellos pueden salir cuando quieran.
- Pantalla Huerto Urbano y los ODS con los objetivos de la Agenda 2030 que cumple la app y lo que aporta el huerto de cada usuario.

Modo admin

- Estadísticas de toda la app.
- Precios de mercado reales por cultivo (Mercamadrid y Ministerio de Agricultura, con fuente y fecha), precio del agua y porcentaje de impuestos.
- Gestión de usuarios (dar o quitar admin, borrar).
- Cargar un huerto de ejemplo para hacer demostraciones.

## Capturas

| Inicio | Gráficas y beneficio | Frente a la temporada anterior |
| :---: | :---: | :---: |
| <img src="docs/capturas/inicio.png" width="220" alt="Inicio" /> | <img src="docs/capturas/graficas.png" width="220" alt="Gráficas" /> | <img src="docs/capturas/frente-anterior.png" width="220" alt="Frente a la temporada anterior" /> |
| **Nueva siembra** | **Filtros** | **Modo oscuro** |
| <img src="docs/capturas/consejos.png" width="220" alt="Consejos al sembrar" /> | <img src="docs/capturas/filtros.png" width="220" alt="Filtros" /> | <img src="docs/capturas/oscuro.png" width="220" alt="Modo oscuro" /> |
| **Agua por parcela y coste** | **Precios reales con su fuente** | **Tamaño del texto** |
| <img src="docs/capturas/agua.png" width="220" alt="Gráfica de agua por parcela" /> | <img src="docs/capturas/precios.png" width="220" alt="Precios de mercado con fuente y fecha" /> | <img src="docs/capturas/texto.png" width="220" alt="Opción de tamaño del texto" /> |
| **Más (modo sencillo)** | **Huerto Urbano y los ODS** | **Siembras** |
| <img src="docs/capturas/mas.png" width="220" alt="Pantalla Más del modo sencillo" /> | <img src="docs/capturas/ods.png" width="220" alt="Pantalla de los ODS" /> | <img src="docs/capturas/siembras.png" width="220" alt="Siembras con su planta y su barra hasta la cosecha" /> |
| **Plano del huerto** | **Entrada** | **Riegos por día** |
| <img src="docs/capturas/plano.png" width="220" alt="Plano del huerto con los cultivos dibujados sobre la tierra" /> | <img src="docs/capturas/entrada.png" width="220" alt="Pantalla de entrada con el paisaje del huerto" /> | <img src="docs/capturas/riegos.png" width="220" alt="Riegos agrupados por día" /> |
| **Calendario y cantidades** | **¿Cuánto siembro?** | **Diario del huerto** |
| <img src="docs/capturas/calendario.png" width="220" alt="Meses con y sin cosecha y qué sembrar para llenarlos" /> | <img src="docs/capturas/cantidades.png" width="220" alt="Plantas, metros y kilos según los que sois en casa" /> | <img src="docs/capturas/diario.png" width="220" alt="Lo que ha pasado en el huerto, día a día" /> |
| **Etiquetas QR** | **¿Qué le pasa a mi planta?** | **Comparar variedades** |
| <img src="docs/capturas/etiquetas.png" width="220" alt="Etiquetas con código QR para cada parcela" /> | <img src="docs/capturas/diagnostico.png" width="220" alt="Qué puede tener la planta, cómo comprobarlo y qué hacer" /> | <img src="docs/capturas/variedades.png" width="220" alt="Kilos por planta de dos variedades de tomate" /> |

Versión de PC (pantallas de 1000 px o más): menú lateral, inicio en dos columnas y listas en cuadrícula.

<p align="center">
  <img src="docs/capturas/escritorio-entrada.png" width="800" alt="Entrada en la versión de PC" />
</p>
<p align="center">
  <img src="docs/capturas/escritorio.png" width="800" alt="Inicio en la versión de PC" />
</p>
<p align="center">
  <img src="docs/capturas/escritorio-parcelas.png" width="800" alt="Parcelas en la versión de PC" />
</p>

## Fuentes de datos

| Dato | Fuente | Cómo se usa |
| --- | --- | --- |
| Tiempo y lluvia | [Open-Meteo](https://open-meteo.com/) (modelo AROME de Meteo-France) | Previsión de 3 días y lluvia de los 3 días anteriores. Gratis, sin clave y solo recibe coordenadas. |
| Clima de la zona | [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) (histórico) | Mínimas y máximas de los últimos 5 años en la ciudad elegida, para saber cuándo hiela y ajustar los meses de siembra (`src/clima.js`). |
| Precios mayoristas | [Mercasa](https://www.mercasa.es/precios-y-mercados-mayoristas/) (Mercamadrid) | Tomate, lechuga, pimiento, cebolla, patata, judía verde, coliflor, berenjena, sandía, alcachofa, escarola y lombarda. |
| Precios en origen | [Ministerio de Agricultura](https://www.mapa.gob.es/es/agricultura/temas/producciones-agricolas/frutas-y-hortalizas/boletin_semanal_precios.aspx) (informe semanal de coyuntura) | Calabacín, zanahoria, pepino, espinaca, acelga, ajo, brócoli, puerro y melón. |
| Calendario de cultivos | [Manual de huerto urbano](https://bibliotecas.madrid.es/UnidadesDescentralizadas/Educacion_Ambiental/ContenidosBasicos/Publicaciones/HuertoJardineria/Manual_Huerto_Urbano_2023.pdf) y [ficha de otoño e invierno](https://diario.madrid.es/huertosescolares/wp-content/uploads/sites/46/2022/01/Ficha-otono-invierno.pdf) del Ayuntamiento de Madrid, [guía de la UIB](https://ibdigital.uib.es/greenstone/collect/cd2/index/assoc/io0169.dir/io0169.pdf), [Jardín Botánico de Alcalá](https://botanicoalcala.web.uah.es/wp-content/uploads/La-Huerta-Ecologica-del-Jardin-Botanico.pdf) y [Universidad de Kansas](https://bookstore.ksre.ksu.edu/download/vegetable-garden-planting-guide-revised_MF315) | Días hasta la cosecha, meses de siembra, distancias y familia de 50 cultivos (`src/cultivos.js` y `src/guia.js`). En tomate, pimiento, berenjena, guindilla, cebolla, puerro, lechuga y coles los días se cuentan desde el plantel; los del semillero salen de las semanas que dan [Oklahoma](https://extension.okstate.edu/fact-sheets/growing-vegetable-transplants.html) y [Clemson](https://hgic.clemson.edu/factsheet/starting-seeds-indoors/), menos los de puerro, que salen del manual de Madrid, y los de lechuga, que son estimados. Ajo, haba y guisante sembrados de septiembre a enero tardan más, según las guías de Madrid, la UIB y Alcalá. Son valores medios redondeados: donde las guías no coinciden o no dicen nada (cardo, cebollino, pak choi) se ha puesto un valor habitual. |
| Cuánto sembrar | [Planificá tu huerta](https://argentina.gob.ar/sites/default/files/2023/09/02inta_planifica_tu_huerta.pdf) del INTA (kilos por metro cuadrado) y [Harvest to Table](https://harvesttotable.com/vegetable_crop_yields_plants_p/) (plantas por persona) | Valores medios de 31 cultivos (`src/cantidades.js`). Los de cebolla, ajo, pepino, melón y sandía se han contrastado con las tablas de la [Universidad de Kansas](https://bookstore.ksre.ksu.edu/download/vegetable-garden-planting-guide-revised_MF315) y de la [Universidad de Cornell](https://dlc.cce.cornell.edu/pluginfile.php/376627/mod_resource/content/1/Recommended%20Spacing%20and%20Expected%20Yield%20for%20Garden%20Vegetables%20in%20NY.pdf). Los kilos de puerro siguen siendo estimados. En patata se proponen 10 plantas por persona, para comer en fresco; esas tablas hablan de 50 o más para todo el año. |
| Conservar la cosecha | [Universidad de Minnesota](https://extension.umn.edu/planting-and-growing-guides/harvesting-and-storing-home-garden-vegetables) y [Universidad de Vermont](https://uvm.edu/sites/default/files/storagecharthomeproduce.pdf) (días que aguanta) y [Universidad Estatal de Dakota del Norte](https://www.ndsu.edu/agriculture/extension/publications/freezing-vegetables) (congelar) | Días de 49 cultivos y minutos para escaldar (`src/conservar.js`). Entre las dos primeras se ha elegido un valor prudente. Ajo, puerro, alcachofa, apio, hinojo, kale, chirivía, pak choi, escarola, achicoria, rúcula y guindilla se han contrastado con las tablas de los departamentos de [Educación de Dakota del Sur](https://doe.sd.gov/cans/documents/PeriodicProduce.pdf) y de [Agricultura de Washington](https://cms.agr.wa.gov/WSDAKentico/farm-to-school/9-2_WA-grown_Produce_Basics_Chart.pdf). Cardo, borraja y canónigo siguen siendo estimados. |
| Plagas y enfermedades | [Guía de identificación y control ecológico](https://diario.madrid.es/huertos/wp-content/uploads/sites/39/2024/11/Guia-de-identificacion-y-metodos-de-control-ecologico-de-plagas-y-enfermedades-.pdf) y [Manual de huerto urbano](https://bibliotecas.madrid.es/UnidadesDescentralizadas/Educacion_Ambiental/ContenidosBasicos/Publicaciones/HuertoJardineria/Manual_Huerto_Urbano_2023.pdf) del Ayuntamiento de Madrid, y [Universidad de Maryland](https://extension.umd.edu/resource/blossom-end-rot-vegetables) (falta de calcio), [Universidad de Minnesota](https://extension.umn.edu/yard-and-garden-insects/colorado-potato-beetles) (escarabajo de la patata), [Carolina del Norte](https://content.ces.ncsu.edu/control-of-root-knot-nematodes-in-the-home-vegetable-garden) (nematodos) y [SARE](https://sare.org/publications/crop-rotation-on-organic-farms/physical-and-biological-processes-in-crop-production/managing-plant-diseases-with-crop-rotation/) (mildiu de la cebolla) | Síntomas, cultivos afectados y remedios de 18 problemas y cuáles se quedan en la tierra (`src/problemas.js`). Algunos detalles para reconocerlos y evitarlos son consejos habituales que no salen en esas guías. La app no da dosis: remite a la etiqueta de cada producto. |
| Plantas amigas y enemigas | [Manual de huertos sostenibles en casa](https://www.diputacionalicante.es/wp-content/uploads/2020/07/Manual-huertos-sostenibles-en-casa.pdf) (Diputación de Alicante) para las parejas de los cultivos nuevos | Avisos al sembrar y en el plano (`src/consejos.js`). |

Ninguna fuente de precios tiene API, así que los precios van dentro de la app con su fuente y su fecha (`src/precios.js`) y el admin los puede cambiar. Fresa, calabaza, haba, guisante y rábano no salen en esas fuentes y están marcados como aproximados. Los cultivos añadidos después que no salían en la lista de Mercamadrid llevan un precio estimado y así se indica. Mercamadrid publica la lechuga por unidad (0,88 euros) y la app apunta kilos, así que se pasa a kilos contando 400 g por lechuga, que es una estimación.

## Tecnologías

| Área | Tecnología |
| --- | --- |
| Framework | React Native 0.88 con Expo SDK 58 |
| Lenguaje | JavaScript (React 19, hooks y Context) |
| Persistencia | AsyncStorage (localStorage en web) como copia local y DynamoDB en la nube |
| Backend | AWS: API Gateway, Lambda (Node.js 22), DynamoDB y Cognito, montado con AWS SAM (`backend/`) |
| Tiempo | API de Open-Meteo, modelo AROME de Meteo-France (gratis y sin clave) |
| Ubicación | expo-location |
| Iconos | @expo/vector-icons (Ionicons) |
| Dibujos (paisaje, plantas y pantallas vacías) | react-native-svg, hechos en código |
| Letra de los títulos | Fraunces con expo-font, incluida en la app y recortada a las letras que hacen falta |
| Entrar con Google | expo-auth-session y expo-web-browser (OAuth 2.0 con PKCE contra Cognito) |
| PDF | expo-print y expo-sharing |
| Avisos | expo-notifications (notificaciones locales) |
| Zona segura | react-native-safe-area-context |
| Tests | Jest con jest-expo y Testing Library |
| Pruebas de principio a fin | Playwright (en la versión web) |
| Escritorio | Electron con instalador de Windows (electron-builder) |
| Monitorización | Panel y alarmas de CloudWatch, con avisos por Telegram |

No usa librerías de navegación: las pestañas y los modales están hechos a mano para que la app sea ligera y fácil de seguir.

## Puesta en marcha

Requisitos: Node.js 22 (ver `.nvmrc`) y la app Expo Go en el móvil (o Android Studio con un emulador).

```bash
git clone https://github.com/RaulGalera/huerto-urbano.git
cd huerto-urbano
npm install
npx expo start
```

- Móvil por Wi-Fi: escanear el QR con Expo Go.
- Móvil por cable: `adb reverse tcp:8081 tcp:8081` y abrir `exp://127.0.0.1:8081` en Expo Go.
- Web o escritorio: pulsar `w` en la terminal o ejecutar `npm run web`.

En modo local la primera vez se crea un administrador: usuario `admin`, contraseña `admin123`. Hay que cambiarla desde Mi cuenta.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm start` | Arranca Expo |
| `npm run android` | Abre la app en Android |
| `npm run ios` | Abre la app en iOS |
| `npm run web` | Abre la app en el navegador |
| `npm test` | Ejecuta los tests |
| `npm run lint` | Revisa el código con ESLint y el formato con Prettier |
| `npm run format` | Formatea el código con Prettier y arregla lo que pueda ESLint |
| `npm run e2e` | Genera la versión web y lanza las pruebas de principio a fin |
| `npm run capturas` | Vuelve a hacer las capturas de este README con la versión web ya exportada en `dist` |
| `cd escritorio && npm start` | Abre la versión web exportada como programa de escritorio |
| `cd escritorio && npm run exe` | Crea el instalador de Windows |

## Tests

```bash
npm test
```

GitHub Actions ejecuta los tests y las pruebas de principio a fin en cada pull request y al fusionar en `master` (`.github/workflows/tests.yml`). Al entrar un cambio en `master` calcula la cobertura y actualiza la insignia del principio, que se guarda en la rama `badges`.

Hay unos 700 tests en `__tests__/` y 120 en `backend/test/`:

- Cuentas: contraseñas nunca en claro, registro, siempre un admin, borrar la cuenta, probar sin cuenta y entrar con Google.
- Datos: cola sin conexión, cambios rechazados, copia del dispositivo dañada, fotos y huerto compartido.
- Cálculos: beneficio, precios con su fuente, litros, gráficas, comparación de temporadas y balance en PDF.
- Reglas del huerto: calendario por clima, rotación, plantas amigas, plano, semillas, cantidades, conservación y diagnóstico.
- Pantallas, con Testing Library: se usan como lo haría una persona y se mira lo que queda guardado.
- Normas del proyecto: contraste de colores, botones con nombre y tamaño suficiente, todos los textos traducidos y el README al día con los archivos.
- API: permisos, validación, límites, sensores y borrado de cuentas, sin necesitar AWS.

### Pruebas de principio a fin

```bash
npx playwright install chromium
npm run e2e
```

Están en `e2e/`. Abren la versión web en un navegador con tamaño de móvil y usan la app como una persona, buscando los botones y campos por su nombre accesible:

- `huerto.spec.js`: entrar, registrarse, crear una parcela, regarla, sembrar paso a paso, el plano, las plagas, las semillas, cambiar de idioma, de modo y de tamaño de letra, y probar sin cuenta.
- `funciones.spec.js`: calendario del año, cuánto siembro, diario, logros, variedades, diagnóstico y abrir una parcela desde su etiqueta QR.
- `fotos.spec.js`: poner y quitar fotos, que siguen ahí al recargar.
- `accesibilidad.spec.js`: revisión con axe-core (WCAG 2.2 AA) en claro y oscuro, usar la app solo con el teclado y con reducir movimiento.
- `aparte.spec.js`: las pantallas que la web descarga después abren sin conexión, y si una falla se puede reintentar.
- `pestanas.spec.js` y `seguridad.spec.js`: dos pestañas abiertas no se pisan los datos y la web no deja ejecutar código de fuera.

## Versiones, APK y Windows

El APK de Android y el instalador de Windows de cada versión se descargan en [Releases](https://github.com/RaulGalera/huerto-urbano/releases). El APK se abre en el móvil y se instala (puede pedir permitir apps de origen desconocido).

En Windows se descarga `huerto-urbano-vX.Y.Z-windows.exe` y se instala como cualquier programa, con acceso directo en el escritorio y en el menú Inicio. El instalador no está firmado, así que la primera vez Windows SmartScreen avisa de que es una app desconocida: hay que pulsar "Más información" y después "Ejecutar de todas formas". Se desinstala desde Configuración > Aplicaciones.

La versión de escritorio está en la carpeta `escritorio`: es la versión web de Expo dentro de Electron, con la misma cuenta y la misma nube que el móvil. Para probarla o compilarla a mano:

```bash
npx expo export --platform web
cd escritorio
npm install
npm start
npm run exe
```

`npm start` abre la app en una ventana y `npm run exe` deja el instalador en `escritorio/salida` (hay que compilarlo en Windows).

Para publicar una versión nueva:

1. En una rama `chore/release-X.Y.Z`, subir la versión en `app.json`, `package.json` y `escritorio/package.json` y pasar lo de "Sin publicar" del CHANGELOG a una sección con el número y la fecha. Abrir la PR y fusionarla cuando pasen los tests (`master` está protegida y no admite push directo).
2. Crear el tag sobre `master` y subirlo: `git tag vX.Y.Z` y `git push origin vX.Y.Z`. Si alguna de las tres versiones no coincide con el tag, el workflow se para.
3. El workflow `release.yml` pasa los tests, genera el proyecto Android con `expo prebuild`, compila el APK con Gradle y lo firma. A la vez, en una máquina Windows, exporta la web y crea el instalador `.exe` con electron-builder. Al final crea el Release con los dos archivos y las notas del CHANGELOG.

La dirección de la API y los datos de Cognito van como variables del repo (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_COGNITO_REGION` y `EXPO_PUBLIC_COGNITO_CLIENTE`, en Settings > Secrets and variables > Actions > Variables). Si falta alguna el workflow se para, para no publicar un APK ni un .exe en modo local. `EXPO_PUBLIC_COGNITO_DOMINIO` es opcional: si está, la app enseña el botón Continuar con Google (ver [docs/entrar-con-google.md](docs/entrar-con-google.md)).

La firma usa un keystore guardado en los secretos del repo (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`). El keystore nunca se sube al repo. Hay que guardar una copia, porque sin el mismo keystore no se pueden publicar actualizaciones que se instalen encima.

## Arquitectura

```
App.js                    Sesión, idioma y qué pantalla se ve
src/

  Cuentas y nube
    cuenta.js               Elige modo local o nube. Modo local: usuarios, sesión, precios
    contextoCuenta.js       El Context de la cuenta, separado para no crear dependencias en círculo
    cuentaNube.js           Modo nube: cuenta con Cognito, perfil y precios desde la API
    invitado.js             Probar sin cuenta y pasar lo apuntado a la cuenta nueva
    nube.js                 Login con Cognito, renovar el token y llamar a la API
    sesion.js               Dónde se guarda la sesión: almacén seguro en el móvil
    google.js               Entrar con Google: OAuth con PKCE contra el dominio de Cognito
    registro.js, contrasena.js
                            Fallos del registro campo a campo y reglas de la contraseña
    claves.js, sha256.js    Contraseñas locales con sal y migración de las antiguas
    compartir.js            Huerto compartido: código de invitación y qué puede cambiar cada uno
    limpiar.js              Borrar del dispositivo lo que ya no toca guardar

  Datos y sincronización
    datos.js                DatosProvider: guarda, borra y sincroniza los datos del huerto
    almacenHuerto.js        Leer y escribir en el dispositivo todo lo de un huerto, con sus claves
    envios.js               Mandar un cambio a la API juntándolo con lo que hayan cambiado otros
    huella.js               Resumen de lo leído, para saber si alguien lo ha cambiado antes de guardar
    useFotosHuerto.js       Hook con las fotos del huerto: subir, leer, copiar y quitar
    modelo.js               Las listas del huerto y las funciones puras para juntar y borrar en cascada
    copiaLocal.js, lectura.js
                            Leer la copia del dispositivo, también si está dañada
    cola.js, reconectar.js  Cola de cambios sin conexión y cuándo volver a intentarlo
    compatibilidad.js       Guardar en el dispositivo lo que un servidor antiguo no entiende
    otraPestana.js          Enterarse de los cambios hechos en otra pestaña del navegador
    indice.js               Buscar por id y por grupo sin recorrer la lista entera cada vez
    porPartes.js            Enseñar primero el principio de una lista larga y el resto a continuación
    fotos.js                Elegir, reducir y guardar fotos
    pedir.js                Pedir el tiempo y el clima sin quedarse esperando para siempre
    ejemplo.js              Huerto de ejemplo para demostraciones

  Reglas del huerto
    cultivos.js, guia.js, nombres.js
                            Los 50 cultivos: días hasta la cosecha, meses de siembra, familia y ficha
    clima.js                Zona fría, templada o cálida, heladas y hasta qué día se puede sembrar
    consejos.js             Rotación de cultivos y plantas amigas y enemigas
    dondeSembrar.js         En qué parcela le va mejor a cada cultivo
    temporadas.js           Proponer la temporada nueva o la que toca al sembrar
    riego.js                Litros de cada riego, goteo automático y días para regar
    useRegar.js             Apuntar el riego de una o varias parcelas, sin repetirlo el mismo día
    tiempo.js, ubicacion.js
                            Previsión de Open-Meteo, lluvia de los últimos días, consejo de riego y GPS
    plano.js, nombresPlano.js
                            Cuadrícula de la parcela, vecinas y nombres de sus cultivos
    planoASiembras.js       Qué cultivos del plano faltan por sembrar y cuántas plantas caben
    rellenar.js             Reglas para rellenar el plano de una parcela
    repetir.js              Copiar las siembras de otra temporada rotando de parcela
    semillas.js             Estado de las semillas guardadas y descuento al sembrar
    tiemposPropios.js       Días hasta la cosecha según lo que ha tardado en tu huerto
    calendarioAnual.js      Meses con y sin cosecha y qué sembrar para llenarlos
    cantidades.js           Cuánto sembrar según las personas de casa
    diasCosecha.js          Días hasta la cosecha según se siembre semilla o plantel, y en frío o no
    conservar.js            Cuánto aguanta cada cosecha y cómo guardarla
    problemas.js            Síntomas y problemas de las plantas, con sus remedios
    memoriaPlagas.js        Lo que funcionó otras veces y las plagas que se quedan en la tierra
    compararVariedades.js, variedades.js
                            Comparar variedades y sugerirlas al escribir
    diario.js, logros.js, racha.js
                            Lo que ha pasado cada día, metas cumplidas y días seguidos
    iot.js                  Sensores de humedad y válvulas
    ods.js                  Objetivos de Desarrollo Sostenible e impacto del huerto

  Dinero y resultados
    precios.js              Precios de mercado reales con su fuente y fecha
    calculos.js             Beneficio por temporada, por parcela y por cultivo
    estadisticas.js, graficas.js
                            Comparación de temporadas y datos de las gráficas
    informe.js, pdf.js, guardarPdf.js, guardarPdf.web.js
                            HTML del balance, crear el PDF y guardarlo en el móvil
    etiquetas.js, qr.js, enlaces.js
                            Etiquetas de las parcelas, código QR y abrir la que se escanea

  Pantalla y ayudas
    estilos.js, ancho.js, modo.js
                            Colores, letra, tamaños de pantalla y modo sencillo o completo
    idioma.js, textos/      Elegir el idioma y los textos en inglés
    camposFormulario.js     Revisar los campos de un formulario antes de guardar
    vivas.js                Qué siembras siguen en la tierra, aunque su temporada haya acabado
    sugerencias.js, vacios.js, grupos.js
                            Cultivos sugeridos, listas vacías y agrupar por día o por mes
    avisos.js, notificaciones.js, notificaciones.web.js
                            Avisos de riego y de siembra programados en el móvil
    confirmar.js            Preguntar antes de borrar o salir
    paisaje.js, crecimiento.js, dibujo.js, iconosCultivo.js
                            Paisaje del inicio y dibujos de las plantas
    movimiento.js, useTiempo.js, useClima.js
                            Hooks de animación, del tiempo y del clima
    teclado.js              Dejar sitio al teclado del móvil en los formularios
    arranque.js             Pasar la web de la dirección http antigua a la https
    web.js                  Foco y teclado en la versión web
    seguro.js               No dejar escribir código en los textos
    legal.js                Responsable y versión aceptada (los textos, en textos/legal.js)
    util.js                 Fechas, números, buscador y ayudas varias

  componentes/              Piezas que se repiten. Las listas usan ListaEditable y los
                            formularios, Formulario
    formulario/             Cada tipo de campo: desplegable, opciones y texto
    plano/                  Cuadrícula, contador, selector de cultivos y pasarlos a siembras
  pantallas/                Una por archivo: Inicio (modo sencillo), Resumen (inicio completo),
                            Mas, Parcelas, FichaParcela, Siembras, Repetir, Riegos, Cosechas,
                            Temporadas, Plagas, Diagnostico, Plano, Calendario,
                            Semillas, Diario, Etiquetas, Guia, Sensores, Compartir, Login,
                            Condiciones, Perfil, Admin, Legal, Ods
    calendario/             Las tres partes de Calendario y cantidades
    perfil/                 Las tarjetas de Mi cuenta
    aparte, aparte.web      Las pantallas que la web descarga por separado, en ratos libres

__tests__/                Tests de Jest
e2e/                      Pruebas de principio a fin con Playwright
backend/                  API REST en AWS (ver backend/README.md)
escritorio/               Programa de escritorio con Electron e instalador de Windows
scripts/                  Versión y notas del Release, insignia de cobertura, capturas, recortar las letras
                          (npm run fuentes, al usar un icono nuevo) y política de seguridad de la web
docs/                     Legal, ODS, accesibilidad, Google, redespliegue y capturas
.github/workflows/        Tests en cada PR y Release con APK y .exe al subir un tag
```

La app funciona en dos modos. Si existe el archivo `.env` con la URL de la API y el cliente de Cognito (ver `.env.example`), usa la nube: la cuenta va en Cognito y los datos en DynamoDB, con una copia en el móvil para seguir funcionando sin internet. Los cambios hechos sin conexión se guardan en una cola (`src/cola.js`) y se envían al volver la red. Si no hay `.env`, todo se guarda solo en el móvil como antes (así funcionan los tests y GitHub Actions). Cómo montar la API está en `backend/README.md`.

El estado se reparte en dos Context de React:

- `CuentaProvider` (src/cuenta.js): lista de usuarios, sesión activa y configuración global de precios.
- `DatosProvider` (src/datos.js): datos del huerto del usuario con sesión, guardados con la clave `huerto_datos_<idUsuario>`.

Qué pasa al guardar un riego, por ejemplo:

1. La pantalla llama a `guardar('riegos', riego)` y la lista cambia al momento, sin esperar a la red.
2. Se guarda la copia en el dispositivo.
3. En modo nube, el cambio entra en la cola (`src/cola.js`) y se manda a la API (`src/envios.js`). Sin conexión, espera ahí.
4. Si la API lo rechaza (un dato no válido, por ejemplo), se aparta y la app lo avisa para reintentarlo o descartarlo. No se pierde ni frena a los demás.
5. Si era un cambio en algo que ya existía, antes de mandarlo se lee cómo está en la nube y solo se cambian los campos tocados (`mezclar`, en `src/modelo.js`). Así dos personas pueden cambiar la misma siembra sin pisarse.

Al abrir la app pasa al revés: primero se enseña la copia del dispositivo, después se manda lo que haya en la cola y al final se baja el huerto de la nube, con lo pendiente puesto encima.

```mermaid
flowchart LR
  subgraph PA[Pantallas]
    R[Resumen]
    P[Parcelas, Siembras, Riegos, Cosechas]
    T[Temporadas]
    PE[Perfil y Admin]
  end
  subgraph ES[Estado]
    CU[CuentaProvider: usuarios, sesión y precios]
    DA[DatosProvider: datos del huerto]
  end
  subgraph LO[Lógica sin React]
    CA[cálculos, estadísticas, gráficas]
    CO[consejos, cultivos, avisos]
    TI[tiempo, ubicación]
    EX[informe, pdf]
  end
  PA --> ES
  PA --> LO
  ES --> AS[(AsyncStorage)]
  ES --> API{{API en AWS: Lambda, DynamoDB y Cognito}}
  TI --> OM{{Open-Meteo}}
  CO --> NO{{Notificaciones del móvil}}
```

La lógica que se puede probar (cálculos, fechas, tiempo, claves) está en módulos sin React, separada de las pantallas.

## Modelo de datos

```
Usuario     id, usuario, nombre, clave, sal, v, rol (admin | usuario), idioma, tema, texto, modo (sencillo | completo),
            avisos, bienvenida, foto, creado, legal
Temporada   id, nombre, inicio, fin
Parcela     id, nombre, metros, ubicacion, aireLibre (si | no), caudal, regadera, goteros, litrosGotero,
            goteoAuto (si | no), goteoMinutos, goteoDesde, gastos, gastosCada (temporada | mes | anio | unico), gastosFecha, impuestos,
            sensor, valvula, humedadMin, riegoMinutos, riegoAuto (si | no), plano (filas, columnas, celdas), fotos (ids, hasta 6), notas
Foto        id, datos (JPEG en base64), fecha. En la nube van aparte de los datos del huerto para que cargar la app siga siendo rápido
Siembra     id, cultivo, variedad, parcelaId, temporadaId, fecha, origen (semilla o plantel), cantidad, fotos (ids, hasta 6), notas
Riego       id, parcelaId, fecha, metodo, minutos, regaderas, litros, auto (si | no)
Cosecha     id, siembraId, fecha, kilos, destino (consumo | venta), precioVenta, fotos (ids, hasta 6), notas
Plaga       id, parcelaId, siembraId, fecha, clase (plaga | enfermedad), problema, tratamiento, resultado (pendiente | bien | regular | mal), notas
Semilla     id, cultivo, variedad, cantidad, caducidad, notas
Ajustes     ciudad (nombre, latitud, longitud), clima (zona y heladas), zona (elegida a mano), lluvias (mm por día, últimos 30 días)
Config      precios (EUR/kg por cultivo), versionPrecios, precioAgua (EUR/m3), impuestos (%)
```

Las fechas se guardan en ISO (AAAA-MM-DD) y se muestran como DD/MM/AAAA. Al borrar una parcela, siembra o temporada se borra en cascada lo que depende de ella.

## Cálculo del beneficio

```
beneficio = ventas (kilos vendidos x precio de venta)
          + ahorro (kilos de consumo propio x precio de mercado)
          - litros / 1000 x precio del agua
          - gastos de las parcelas usadas en la temporada
          - impuestos (porcentaje de cada parcela sobre lo que se gana con sus ventas)
```

Los litros de cada riego salen de los minutos x caudal de la manguera (12 L/min si no se pone), de las regaderas x litros de la regadera (10 L) o de los minutos de goteo x goteros x litros por hora de cada gotero (2 L/h). Si se escriben los litros a mano, mandan esos.

Los gastos de la parcela se reparten según cada cuánto se pagan: por temporada cuentan enteros, al mes o al año se prorratean por los días de la temporada y el pago único cuenta en la temporada en la que cae su fecha. Cada parcela puede tener su porcentaje de impuestos (por ejemplo, una parcela catastral sí paga y unas macetas en la terraza no); si se deja vacío se usa el general que pone el admin. Para los impuestos, a las ventas de la parcela se les resta la parte de agua y gastos que les toca según lo que pesan en los ingresos.

La ganancia de cada cultivo sale de repartir las cuentas de su parcela:

```
ganancia del cultivo = lo que valen sus kilos (vendidos o de consumo propio)
                     - (agua + gastos de la parcela) / número de siembras de la parcela
                     - impuestos de la parcela x sus ventas / ventas de la parcela
```

Ejemplo: un bancal con tomate y lechuga gasta 12 EUR entre agua y gastos, así que cada siembra paga 6 EUR. Si los tomates valen 20 EUR y las lechugas 4 EUR, el tomate gana 14 EUR y la lechuga pierde 2 EUR. Si un cultivo está en varias parcelas, se suman. Los costes de las parcelas regadas sin nada sembrado salen aparte, y así la suma de todo es siempre el beneficio de la temporada.

Cada cuántos días toca regar depende del cultivo que más agua pide en la parcela (2 días los de mucha agua como el tomate, 3 los normales y 5 los de poca como el ajo), con un día menos en verano y uno o dos más en primavera, otoño e invierno. Una parcela sin nada sembrado no avisa.

Está en `src/calculos.js`. Los precios de mercado son reales (ver [Fuentes de datos](#fuentes-de-datos)) y el administrador los puede cambiar. Si cambian los precios de la app, los que el admin no había tocado se actualizan solos.

## Idiomas

Español (por defecto) e inglés. Las pantallas escriben el texto en español dentro de `t()` y la traducción está en `src/textos/en.js` (y en `src/textos/funciones.js`), con el texto en español como clave. Para añadir un idioma se crea otro archivo igual en `src/textos/` y se añade en `src/idioma.js`. Si falta una traducción se ve el texto en español, y un test avisa.

## Privacidad, ley y accesibilidad

La app está pensada para cumplir el RGPD, la LOPDGDD, la LSSI, la Ley 11/2023 de accesibilidad y las normas de Google Play:

- Edad mínima de 14 años y aceptación de la política de privacidad al registrarse (también al entrar por primera vez con Google), guardando versión y fecha. Si los textos cambian se vuelven a pedir.
- La política dice dónde está de verdad el servidor (us-east-1 durante el curso, con la transferencia cubierta por el Marco de Privacidad UE-EE. UU.) y que hay copia de seguridad de 35 días.
- Con Google solo se pide el nombre, no el email.
- Política de privacidad, aviso legal, condiciones y accesibilidad dentro de la app, a dos toques como mucho.
- Derechos del usuario desde la app: ver, corregir y borrar sus datos. Una copia de los datos se pide por correo.
- El GPS solo se pide cuando el usuario pulsa el botón.
- Sin publicidad, sin analítica y sin SDK de terceros. La letra va dentro de la app, no se descarga de Google Fonts.
- Accesibilidad (WCAG 2.2 AA, EN 301 549), detalle en [docs/accesibilidad.md](docs/accesibilidad.md):
  - La versión web y la de PC se usan enteras con el teclado: foco bien visible, enlace para saltar al contenido, barra espaciadora en casillas y opciones, y Escape para cerrar ventanas.
  - La web marca el idioma, las zonas de menú y contenido, y los iconos no se leen. Errores y avisos se anuncian solos.
  - Sin contenido que sea solo sonido, se puede usar sin oír.
  - Todos los botones tienen rol y nombre para lectores de pantalla (TalkBack, VoiceOver), las pestañas y opciones dicen cuál está elegida y los títulos se anuncian como encabezados.
  - Todos los campos de texto tienen etiqueta.
  - Contraste de colores de 4,5:1 o más en el tema claro y en el oscuro, comprobado con un test.
  - Tamaño del texto ajustable en Mi cuenta, además de respetar el tamaño de letra del móvil.

El detalle y lo que tiene que cumplir el servidor está en [docs/cumplimiento-legal.md](docs/cumplimiento-legal.md). Para borrar la cuenta sin tener la app instalada (lo pide Google Play) hay una página web en la ruta `/borrar-cuenta` de la API.

## Objetivos de Desarrollo Sostenible

La app ayuda a cumplir seis ODS de la Agenda 2030: 2 (hambre cero), 6 (agua), 10 (reducción de las desigualdades), 11 (ciudades sostenibles), 12 (consumo responsable) y 13 (clima). Se explican dentro de la app en Más > Huerto Urbano y los ODS, con los kilos de kilómetro cero, los metros de zona verde y los litros por kilo de cada usuario. El detalle de cada objetivo, su meta y la funcionalidad que lo cumple está en [docs/ods.md](docs/ods.md).

## Seguridad

- Contraseñas con sal aleatoria de 16 bytes y 2000 vueltas de SHA-256. Las cuentas con el formato antiguo se migran solas al iniciar sesión.
- El repositorio no contiene claves ni secretos. Los ficheros `.env` están en `.gitignore`.
- `npm audit --omit=dev` sin vulnerabilidades, comprobado en GitHub Actions en cada push. Las que quedan son de Jest y solo se usan al pasar los tests.
- La API comprueba el usuario con el token de Cognito, valida todo lo que llega, no da detalles de los errores y limita las peticiones por segundo. Detalle en [backend/README.md](backend/README.md#seguridad).
- CodeQL analiza el código en cada pull request y una vez por semana, buscando fallos de seguridad y de calidad (`.github/workflows/codeql.yml`). Las acciones de GitHub van fijadas a un commit concreto y solo el paso que publica la versión puede escribir en el repositorio.
- Dependabot revisa cada semana las dependencias de la app y del programa de escritorio, y cada mes las de GitHub Actions, y abre una pull request cuando hay una versión nueva o un fallo de seguridad (`.github/dependabot.yml`). Las versiones grandes de Expo y React Native se suben a mano con `npx expo install --fix`.
- Open-Meteo no necesita clave y solo recibe coordenadas, nunca datos del usuario.
- La app web del laboratorio de AWS se abre por https en la dirección de la cubeta de S3, porque el Learner Lab no deja crear CloudFront. La dirección http antigua lleva sola a la nueva. Si en ese navegador quedan datos sin subir, espera a que se suban, y si hay un huerto apuntado sin cuenta se queda en la antigua hasta que se crea la cuenta (`src/arranque.js`).
- La web solo puede hablar con la API, Cognito y Open-Meteo, no ejecuta código de fuera y no se abre dentro de otra página.

## Hoja de ruta

Hecho

- [x] Parcelas, siembras, riegos, cosechas y temporadas con buscador y filtros.
- [x] Tiempo, lluvia como riego y avisos de riego en el móvil.
- [x] Calendario de cultivos, rotación y plantas amigas.
- [x] Beneficio con precios reales, PDF y comparación con la temporada anterior.
- [x] Español e inglés, modo oscuro, tamaño del texto y accesibilidad.
- [x] Tests, pruebas de principio a fin y GitHub Actions.
- [x] APK firmado en GitHub Releases con cada versión.
- [x] Programa de escritorio para Windows con instalador .exe.
- [x] API REST en AWS con login de Cognito, datos en DynamoDB, uso sin conexión y página web para borrar la cuenta.
- [x] Panel y alarmas de CloudWatch con avisos por Telegram.
- [x] Icono propio y pantalla de carga.
- [x] Sensores de humedad y válvulas de riego con Tuya Cloud, riego automático y modo demostración.
- [x] Modo sencillo para personas mayores, plano del huerto y fotos.
- [x] Rediseño visual, entrar con Google y pantalla de ODS.

- [x] Fórmulas de beneficio definitivas, con la ganancia de cada cultivo.
- [x] Fotos en siembras y cosechas.
- [x] Recordatorio de siembra según el calendario de cultivos.
- [x] Huerto compartido, semillas, probar sin cuenta y etiquetas QR.

Pendiente

- [ ] Servidor en la Unión Europea para publicarla en Google Play.
- [ ] Probar los sensores con hardware real (de momento, con el modo demostración).

## Convenciones del proyecto

- Código en español y sin comentarios. Los nombres de variables, funciones, archivos y claves van sin acentos; los textos que ve el usuario sí llevan tildes y eñes.
- Un commit por cada mejora, con mensaje corto en español y formato `tipo(ámbito): descripción` (`feat`, `fix`, `docs`, `refactor`...).
- Estilo del código marcado por ESLint y Prettier (`eslint.config.js`, `.prettierrc.json`).
- Antes de subir: `npm run lint` y `npm test` tienen que pasar enteros, y `npm run e2e` si se tocan pantallas.
- Los cambios de cada versión se apuntan en [CHANGELOG.md](CHANGELOG.md).
- Cómo trabajar con ramas, issues y pull requests: [CONTRIBUTING.md](CONTRIBUTING.md).
