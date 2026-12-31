# Cambios

Todos los cambios importantes de la app. Las fechas van en formato AAAA-MM-DD.

## [Sin publicar]

## [1.20.1] - 2026-12-31

### Corregido

- Si al entrar o al crear la cuenta el servidor falla, la app dice qué ha pasado. Antes se quedaba en la misma pantalla sin ningún mensaje.
- En el móvil, el precio y el botón de añadir un cultivo ya no se salen de la pantalla en Administración.
- En pantallas estrechas con la letra muy grande, el título del inicio ya no parte las palabras.
- Los textos con un solo día, planta o parcela van en singular, y si ha llovido hoy lo dice en vez de poner hace 0 días.
- Con la app en inglés, los errores de compartir el huerto y de los sensores también salen en inglés.

## [1.20.0] - 2026-12-29

### Cambiado

- En el modo sencillo ya no sale Temporadas en Más, porque se crean solas al sembrar. En el modo completo sigue igual.
- Cambiar de pestaña es casi inmediato: las demás pestañas se preparan en ratos libres, antes de tocarlas.
- La guía, el calendario, las etiquetas, el diario y las listas largas enseñan enseguida lo primero y completan el resto a continuación.
- La app descarga menos al abrir: las letras y los iconos llevan solo lo que se usa y el logo pesa menos.
- La web abre antes: las pantallas que no salen al principio, como la guía, el plano o el calendario, se descargan después, en ratos libres. Si alguna no llega por falta de conexión, lo dice y deja reintentar.

## [1.19.0] - 2026-12-27

### Cambiado

- El inicio completo va por orden: primero lo de hoy (riegos, tiempo y calendario) y debajo el resumen de la temporada, con sus gráficas y su dinero. Los botones de temporada están junto a lo que cambian.
- En un huerto vacío, el inicio completo guía los primeros pasos igual que el sencillo, sin contadores ni gráficas a cero.
- Estadísticas y dinero empieza por el resumen de la temporada, y el tiempo queda al final.
- El beneficio de la temporada enseña el resultado, y el reparto por parcela y por cultivo se abre con un toque. El PDF sigue llevándolo todo.
- Los formularios del modo completo son más cortos: el caudal, los goteros, los gastos, los impuestos y los sensores de una parcela, y la temporada de una siembra, quedan en Más datos. Si ya están puestos, salen abiertos.
- En el modo sencillo, al apuntar una plaga ya no se pregunta si el tratamiento funcionó. Se pregunta después, al abrirla.
- El modo sencillo o completo se elige en un solo sitio, Mi cuenta, que ahora lo enseña arriba y explica qué trae cada uno. Antes estaba también en Más.
- El calendario del año y ¿Cuánto siembro? están juntos en una pantalla, Calendario y cantidades, en Más (modo completo). Lo que marcas en ¿Cuánto siembro? no se pierde al mirar el calendario.
- El resumen compara cada temporada con la misma época del año anterior, la primavera con la primavera, y si no la hay, con la temporada de antes. Mientras la temporada sigue en marcha lo dice y no la marca como peor.

### Corregido

- Al regar por goteo sin goteros puestos, la app dice dónde se ponen: en Más datos de la parcela.
- En inglés, el botón de vaciar una casilla del plano ya no parece decir que la casilla está vacía.
- En pantallas estrechas, la fecha del inicio ya no toca la foto de la cuenta.
- El calendario del inicio ya no dice que no hay ninguna siembra pendiente de cosechar cuando sí la hay para los próximos días: dice que hoy no hay nada listo.
- En un huerto compartido, subir un dato que el servidor antiguo no guardaba, como si es semilla o plantel, ya no puede pisar lo que otra persona ha cambiado mientras tanto.
- Si cambias algo, se corta la conexión y lo vuelves a dejar como estaba, se queda como lo dejaste. Antes podía volver el primer cambio.
- Si dos personas guardan la misma siembra, cosecha o parcela en el mismo instante, también se juntan los dos cambios. Hace falta redesplegar el servidor; con el anterior la app sigue funcionando igual que antes.
- Lo que se recoge de una vez, como la patata o la lechuga, deja de salir plantado dos semanas después de la última cosecha. Antes su parcela seguía pidiendo agua hasta el final de la temporada.
- Lo que se apunta para más adelante, por ejemplo al repetir las siembras, no sale como plantado ni en el diario hasta que llega el día.
- Un pago único hecho entre dos temporadas, o en una parcela sin siembras ni riegos, ya cuenta en el beneficio, y siempre una sola vez.
- Tomate y tomates salen juntos también en los kilos por cultivo, en los filtros, en las parcelas y en el PDF, igual que en la ganancia.
- Los kilos se enseñan con los decimales que hacen falta. Antes 1,25 kg salía como 1,3 y una cosecha de 40 gramos como 0 kg.
- El beneficio y el PDF dicen cuántos riegos no llevan litros apuntados, porque esa agua no se cuenta.
- La lista de temporadas pone Beneficio delante de la cifra, que en negativo salía con dos guiones seguidos.

## [1.18.0] - 2026-12-27

### Añadido

- Al apuntar una siembra de tomate, pimiento, cebolla, coles y otros cultivos de semillero se puede decir si es semilla o plantel, y la fecha de cosecha se ajusta. Si usas un sobre de Mis semillas ya sale puesto.
- El plano dice qué cultivos faltan por sembrar en esa parcela y cuántas plantas caben, y con un toque se apunta la siembra.

### Cambiado

- Mi cuenta solo tiene lo que es de la cuenta: Huerto Urbano y los ODS se abre desde Más, y ya no sale en los dos sitios.
- En la web, Mi cuenta ya no enseña la tarjeta de avisos de riego, que solo decía que allí no funcionan.
- Cerrar sesión ya no sale en rojo, porque no borra nada. El rojo queda para lo que borra.
- El aviso de que estás probando sin cuenta ocupa una línea menos en el móvil, y así se ve antes el huerto.

### Corregido

- Si dos personas o dos dispositivos cambian la misma siembra, cosecha o parcela sin conexión, se juntan los cambios de los dos, también las fotos. Antes se quedaba solo lo último que llegaba.
- Al pasar un huerto del dispositivo a una cuenta, si la nube no acepta un dato se suben los demás y se avisa del que falla. Antes no se subía nada y no se decía.
- Si se daña la lista de cambios por subir se guarda una copia aparte, y al volver a intentar un cambio rechazado ya no puede perderse si la app se cierra justo entonces.
- En un huerto vacío, Cosechas lleva directamente a crear la parcela. Antes mandaba a apuntar una siembra y allí volvía a pedir otra cosa.
- Los meses de siembra y de cosecha se leen como un tramo, por ejemplo de febrero a septiembre, en lugar de la lista entera de meses.
- Al repetir siembras de otra temporada salen primero las que ya se pueden sembrar, y al final las que están fuera de época o ya tienes.
- El botón para apuntar un riego se llama igual en toda la app: Ya he regado. En el inicio completo ponía Regar hoy.
- La entrada ya no saluda con Hola de nuevo a quien abre la app por primera vez, y dice desde arriba que se puede probar sin cuenta.
- En el calendario del inicio completo, lo que se puede sembrar sale en una sola lista: primero lo que se acaba, con su fecha, y después lo más habitual. Antes un mismo cultivo salía en dos listas.

## [1.17.1] - 2026-12-27

### Corregido

- Si cambias de nombre, lo ven también las personas con las que compartes huerto. Antes seguían viendo el antiguo.
- Si al salir de un huerto compartido fallaba la conexión a medias, con un código nuevo se puede volver a entrar.
- Si desconectas los sensores o borras la cuenta justo mientras el servidor los está leyendo, la conexión ya no vuelve a aparecer.
- El calendario del año cuenta el tiempo de semillero: un tomate sembrado en febrero sale para junio y no para abril. La guía dice los días desde el plantel y desde la semilla.
- El ajo, las habas y los guisantes sembrados en otoño o invierno salen con su fecha de cosecha real, en primavera o verano.
- La zanahoria pasa de 75 a 90 días, más cerca de lo que dicen las guías españolas.
- La lechuga se valoraba con el precio de una unidad aunque se apunta en kilos, así que el huerto parecía dar menos dinero. Ahora su precio va por kilo. Si lo habías cambiado a mano, no se toca.
- Una siembra antigua que nunca se cosechó ya no llena todos los meses del calendario, y los cultivos que dan varias veces, como el tomate, cuentan más de un mes.
- Los avisos de plantas que se llevan bien o mal ya no cuentan las que ya se recogieron, y sí las que siguen de la temporada anterior.
- El sitio libre de las parcelas usa la misma regla que el resto de la app para saber qué sigue plantado.
- En la ganancia por cultivo, Tomate y tomates salen juntos.

## [1.17.0] - 2026-12-23

### Añadido

- Al apuntar una siembra en el modo completo se recomiendan las parcelas donde mejor le va a ese cultivo, con el motivo: rotación, compañías y sitio libre. Se elige con un toque.
- ¿Qué le pasa a mi planta? recuerda si ya has tenido ese problema y qué tratamiento te funcionó o no, también al apuntar una plaga a mano.
- La ficha de cada parcela enseña las plagas sin resolver, para contestar con un toque si el tratamiento funcionó, y abre ¿Qué le pasa a mi planta? con las plantas de esa parcela.
- Aviso al sembrar si en esa parcela hubo una plaga que se queda en la tierra, como los nematodos.
- Al sembrar se puede decir de qué semillas tuyas salen y se descuentan, también si vienes del calendario, de ¿Cuánto siembro? o de una parcela. Si solo hay un sobre de ese cultivo, sale ya elegido.

### Cambiado

- También en el modo completo, si no hay temporada para la fecha de la siembra, la app la crea sola. Antes había que salir del formulario para crearla.
- En el modo sencillo, lo que se empieza en el inicio vuelve al inicio al guardar o cancelar. Así el siguiente paso está siempre a la vista.
- En el inicio sencillo, Regar, Sembrar, Cosechar y Guía salen más arriba, antes que el aviso de la época, y los días seguidos solo aparecen cuando hay alguno.
- Al sembrar, las sugerencias empiezan por lo que más plantas y por los cultivos más comunes, como tomate, lechuga o pimiento. Antes iban por orden alfabético y el tomate no salía.
- En el inicio completo, si varias parcelas piden agua, Las he regado todas las apunta de una vez, con Deshacer, y el aviso de cada parcela ocupa la mitad.
- Al apuntar una cosecha salen primero las plantas que están listas y las que ya están dando.
- Si estás en el huerto de otra persona, al volver a abrir la app sigues en él. Antes había que entrar cada vez en Más, Huerto compartido, Abrir. Volver a mi huerto sigue a un toque.
- El consejo para principiantes del inicio completo desaparece a partir de la quinta siembra. La guía sigue en Más.

### Corregido

- Si la app se queda abierta de un día para otro, la fecha, los avisos de riego y el goteo automático se ponen al día solos.
- Si la red devuelve una página que no es de la app (por ejemplo, la de entrada de una wifi pública), los cambios ya no se dan por guardados ni se toca lo que hay en el dispositivo.
- Lo que se borra del todo en un dispositivo ya no vuelve a aparecer al abrir la app en otro.
- Con el almacenamiento lleno ya no se avisa de que falta la conexión cuando sí la hay.
- Unas cuentas locales dañadas ya no impiden sincronizar una cuenta nueva.
- El tiempo y el clima dejan de cargar a los 15 segundos si la red no contesta, en vez de quedarse esperando.
- Si faltan las temperaturas de un día ya no se avisa de helada por error.
- Al hacer varios cambios seguidos, los avisos del móvil corresponden siempre al último.
- La pantalla de repetir siembras ya no falla si otra persona o dispositivo borra la temporada mientras está abierta.
- Al acabar una temporada, las plantas que siguen en la tierra ya no desaparecen del inicio, y la app sigue avisando de regarlas. Antes, el 1 de septiembre decía que todo tenía agua, y un ajo sembrado en noviembre dejaba de contar en marzo.
- La lista de siembras junta las de ahora con las que siguen de la temporada anterior, y una cosecha recién apuntada de una de ellas ya no queda escondida por el filtro. Al empezar una temporada tampoco se esconden las cosechas anteriores.
- En el huerto de otra persona, el inicio dice de quién es en lugar de Mi huerto.
- Repetir siembras sale también cuando la temporada acaba de terminar, y al cambiar de parcela reparte las plantas en lugar de juntarlas todas en la primera.
- En el inicio sencillo, una tomatera o un calabacín ya no desaparecen tras la primera cosecha: siguen con su botón Cosechar mientras den. Si hay más de cuatro plantas, un botón lleva a verlas todas.

## [1.16.0] - 2026-12-23

### Seguridad

- La web se abre por https también en el laboratorio de AWS. La dirección antigua y las etiquetas QR ya impresas llevan solas a la nueva, sin perder lo que quede por subir.
- La web ya no se puede abrir dentro de otra página y solo puede enviar datos a la API, Cognito y Open-Meteo.
- El programa de Windows solo puede pedir la ubicación, no abre páginas sin cifrar y no se puede usar para ejecutar otro código.
- La app de Android ya no guarda los datos del huerto en la copia de seguridad de Google ni pide permiso para dibujar encima de otras apps.
- El servidor no confirma las altas con un usuario o un nombre que la app no dejaría poner.
- Unos sensores que no responden ya no pueden retrasar el cierre de la válvula de otra persona.
- El servidor rechaza los datos preparados para provocar errores internos.
- Hay un aviso nuevo para el responsable si la API rechaza muchas peticiones en poco tiempo.

## [1.15.0] - 2026-12-23

### Cambiado

- En el inicio sencillo, al pulsar Regar se ve cuándo se regó cada parcela por última vez.
- En el modo sencillo, con el huerto vacío, el inicio y Estadísticas y dinero solo enseñan cuál es el siguiente paso, sin ceros ni gráficas vacías.
- En el modo sencillo ya no hace falta crear una temporada para empezar. Con la parcela hecha se puede sembrar, y la app crea sola la temporada de esa fecha. En el modo completo se sigue eligiendo a mano.
- El APK pesa unos 18 MB menos, y la versión de Windows ocupa unos 48 MB menos instalada.
- Al registrar un riego, elegir la parcela pone el método que usas siempre en ella. Si ya habías elegido otro, se respeta.
- En el modo admin, los usuarios y las herramientas salen antes que la lista larga de precios.
- En PC, el inicio completo reparte mejor las tarjetas y no deja un hueco a la izquierda.
- El huerto de ejemplo trae el plano de cada parcela y los riegos de la temporada anterior, para que se vea la comparación completa.

### Corregido

- En Android, el teclado ya no tapa el botón Guardar de los formularios ni los campos de la pantalla de entrada.
- En el móvil, Probar sin cuenta se ve nada más abrir la app. Antes quedaba por debajo de la pantalla.
- En Android, los botones de atrás e inicio del sistema se ven bien sobre el fondo claro. Antes salían blancos y no se distinguían.
- Con la letra muy grande en un móvil pequeño, los botones y los textos bajan de línea en lugar de taparse o salirse de la pantalla.
- Con teclado o lector de pantalla, al entrar en una opción de Más se sigue desde esa pantalla y no desde el principio de la página.
- En el inicio sencillo, tocar dos veces Regar ya no apunta dos riegos el mismo día. Un segundo riego de verdad se apunta desde Riegos.
- El botón Borrar de los formularios es más grande.
- Si te sacan de un huerto compartido, la app vuelve al tuyo al momento y borra la copia que quedaba en el dispositivo.
- Al apuntar una cosecha o una plaga, las siembras que se llaman igual en la misma parcela llevan la fecha para distinguirlas.
- El aviso de Guardado, con su botón Deshacer, ya no tapa la última tarjeta de la lista: sale debajo.
- Los riegos sin litros apuntados ya no dicen "0 litros en total".

## [1.14.0] - 2026-12-23

### Añadido

- ¿Qué le pasa a mi planta?, dentro de Plagas y tratamientos. Eliges la planta, marcas lo que ves y te dice qué puede ser, cómo comprobarlo, qué hacer y cómo evitarlo. Con Apuntarlo se abre el registro relleno. Son 18 problemas con reglas fijas y remedios de huerto ecológico.

### Cambiado

- Las listas vacías explican para qué sirve cada una. Si para sembrar, regar o cosechar falta algo antes, la app lo dice, lleva a crearlo y después vuelve a donde estabas. Antes se abría un formulario que no se podía guardar. El plano sin parcelas también lleva a crear la primera.
- En el modo sencillo, los formularios enseñan solo lo necesario. El resto está en Más datos (opcional), que se abre solo si ya hay algo apuntado. Si hay pocas parcelas o siembras, se eligen con un toque en lugar de con un desplegable.
- La temporada nueva viene con el nombre y las fechas puestos según la época del año. Se guarda con un toque y se puede cambiar.
- Al regar, la app recuerda el método que usaste la última vez en esa parcela.
- Al apuntar una cosecha salen primero las siembras de la temporada actual, y la app dice cuántos gramos son o avisa si parecen demasiados kilos.
- Los botones de opciones, filtros, regar hoy, actualizar el tiempo y descargar el PDF son más grandes. Las opciones que no caben bajan de línea en lugar de quedar escondidas a un lado.
- Las tarjetas dicen menos y mejor: la siembra ya cosechada enseña sus kilos en lugar de la fecha estimada, y en las cosechas solo se marca lo que es para vender.
- Más está ordenado en partes: Mi huerto, Aprender y Ajustes. En el modo completo, lo que sirve para preparar las siembras (plano, calendario, ¿Cuánto siembro? y semillas) va aparte, en Planificar.
- En el modo sencillo, el inicio deja regar todas las parcelas de una vez, y las plantas listas llevan un botón Cosechar que abre la cosecha con la planta ya elegida. El aviso de riego apuntado sale abajo, siempre a la vista, y se puede deshacer.
- En el modo sencillo, Estadísticas y dinero ya no repite la portada, el aviso de regar y la guía.
- En el plano se ve primero lo que has sembrado en la parcela y lo que toca este mes. El resto está en el buscador o en Ver todos los cultivos.
- En los formularios, el aviso de lo que falta o está mal sale junto a ese dato y no abajo del todo. Las sugerencias de cultivos se quitan cuando ya has elegido uno.
- ¿Cuánto siembro? tiene un buscador de cultivos.
- En PC, los filtros se abren en una ventana en el centro de la pantalla.
- Los números redondos salen sin el cero de más: 4 kg en lugar de 4,0 kg.
- Los huertos con miles de registros van más sueltos: el beneficio, las gráficas y las listas ya no repasan todo una y otra vez.
- El servidor manda los datos comprimidos, tarda menos en despertar y borra sin leer el huerto entero. Hay que volver a desplegar el backend; mientras tanto la app funciona igual que antes.

### Corregido

- Si había más de tres parcelas con sed, el inicio escondía las demás sin decirlo.
- Al escribir los cultivos y las fechas ya no sale cada palabra con mayúscula («Hasta El 31 De Diciembre»).
- En inglés, los cultivos del resumen, los avisos y los precios salen traducidos, y los números llevan punto decimal.
- En pantallas de 320 px el buscador ya no se sale por la derecha y la pestaña Cosechas no aparece cortada.
- El riego apuntado desde la etiqueta de una parcela usa el método de siempre en lugar de poner manguera.
- La bienvenida empieza por crear la parcela, igual que el inicio.
- Las casillas de marcar son más fáciles de tocar.
- Las etiquetas QR sin parcelas llevan a crear la primera, y el diario vacío ya no ofrece ver los riegos.
- En el huerto de otra persona, el calendario ya no lo llama Mi huerto.
- Cantidades y días de conservación más ajustados en ajo, cebolla, puerro, hinojo y achicoria, contrastados con más fuentes.
- Si el archivo de datos del dispositivo se daña o no se puede leer, la app ya no empieza de cero encima: guarda una copia aparte, avisa y, con cuenta, vuelve a bajarlo todo de la nube.
- Al corregir algo que el servidor había rechazado, la versión equivocada ya no reaparece al sincronizar.
- El riego por goteo que la app apunta sola ya no pisa el que habías corregido desde otro dispositivo.
- Sin cuenta, tener la web abierta en dos pestañas ya no hace que una borre lo que apuntas en la otra.
- El servidor lee siempre lo último guardado. Antes, al apuntar una parcela y sembrar en ella enseguida, podía decir que la parcela no existía.
- Una válvula de riego conectada se cierra aunque se corte la conexión justo al abrirla, se borre la parcela, se desconecten los sensores o se borre la cuenta. Hay que volver a desplegar el backend.
- Al añadir dos fotos muy seguidas, o guardar mientras se prepara una, ya no se pierde ninguna: el formulario espera a que esté lista.

### Seguridad

- La web y el programa de Windows solo ejecutan código propio y solo pueden mandar datos a los servidores de la app.

## [1.13.0] - 2026-12-23

### Añadido

- Calendario del año, en Más (modo completo). Enseña tus siembras a lo largo del año, los meses que te quedarías sin nada que cosechar y qué puedes sembrar a tiempo para llenarlos. También los meses de siembra y cosecha de los 50 cultivos en tu clima, para ver solo un mes o ir directo a sembrar.
- ¿Cuánto siembro?, en Más (modo completo). Dices cuántos sois en casa y qué os gusta comer, y calcula cuántas plantas poner, el sitio que ocupan y los kilos que puedes esperar. Avisa si no te cabe con lo que ya tienes sembrado y lleva a sembrar con la cantidad puesta.
- La fecha de cosecha aprende de tu huerto. Cuando un cultivo (o una variedad) se ha cosechado al menos dos veces, la app usa lo que tardó de verdad en lugar de la media de la guía, y lo dice en la siembra. También sirve para cultivos que no están en la guía. Son cuentas sencillas con tus datos, sin IA.
- Cuánto aguanta cada cosecha. Al apuntarla, y en su tarjeta, sale hasta qué día conviene gastarla. La guía explica dónde guardar cada cultivo y cómo congelarlo.
- Diario del huerto, en Más (modo completo): siembras, cosechas, plagas y, si quieres, riegos, día a día con sus fotos y notas. Se puede ver una sola parcela y recuerda qué hacías hace un año por estas fechas.
- Etiquetas con código QR para las parcelas, en Más (modo completo, desde la web). Se imprimen y se ponen en cada bancal. Al escanear una con la cámara del móvil se abre esa parcela: cuándo se regó, qué hay plantado y botones para apuntar el riego, la cosecha o una plaga.
- Comparar variedades, en el resumen del modo completo. Si has cosechado dos variedades del mismo cultivo, dice cuántos kilos da cada una por planta, lo que tarda y los problemas que ha tenido. Los datos de ejemplo traen dos tomates para verlo.
- Logros, dentro del diario: 12 metas del huerto (primera cosecha, 10 kilos, una semana seguida, cosechar en las cuatro estaciones y otras), con el día en que se consiguieron o lo que falta.

### Cambiado

- La web arranca mucho antes: con una conexión lenta de móvil, de unos 11 segundos a 3,5. Ya no carga 17 familias de iconos que no se usan, enseña el nombre de la app mientras baja y el código se publica comprimido. La app de Android y el programa de Windows también pesan menos.
- Con la sesión iniciada, la app se abre con lo que ya tenía guardado y se pone al día por detrás. Con el servidor en frío se pasa de unos 8 segundos de espera a menos de uno y medio.
- Al volver a la app se traen los cambios hechos desde otro dispositivo. Antes había que cerrarla y abrirla.
- Sin conexión, la app lo dice y cuenta los cambios que faltan por subir. En cuanto vuelve la red se suben solos. También avisa si la sesión ha caducado o si no queda sitio en el dispositivo.

### Corregido

- Un cambio hecho con la red muy lenta se podía perder si se cerraba la app antes de que terminara de mandarse el anterior. Ahora cada cambio queda apuntado en el dispositivo al momento.
- Si una vez fallaba el guardado en el dispositivo, los cambios siguientes dejaban de mandarse a la nube hasta volver a abrir la app.
- Con dos dispositivos, cambiar un ajuste en uno ya no borra los ajustes que se cambiaron en el otro.
- Las fotos hechas sin conexión no se guardan dos veces, y en Android hay diez veces más sitio para ellas.

## [1.12.1] - 2026-12-23

### Cambiado

- Icono nuevo de la app: una planta con tomates en una maceta de barro, con el sol detrás y la ciudad al fondo. Cambia en Android (también en su versión de un solo color), en el programa de Windows, en la pestaña del navegador y en la pantalla de carga.
- La pantalla de entrada enseña el icono de la app en lugar de una hoja.

## [1.12.0] - 2026-12-23

### Añadido

- Probar sin cuenta: en la entrada hay un botón para usar la app sin registrarse. Todo se guarda solo en el dispositivo y, al crear una cuenta nueva, se puede llevar lo apuntado, también las fotos.
- En el plano del huerto, un botón rellena las casillas vacías. Propone cultivos que se siembran ahora en tu clima (o en los próximos meses, si ahora hay pocos), sin repetir la familia de otras temporadas y dando preferencia a los que tocan por rotación y a tus semillas. Nunca junta plantas que se llevan mal y se puede deshacer.
- Mis semillas, en Más: los sobres que tienes en casa, con variedad, cantidad y fecha de caducidad. Dice cuáles se pueden sembrar ya en tu clima y cuáles caducan pronto. Con Sembrar se abre la siembra rellena y, al guardarla, se descuentan. En el modo sencillo solo sale si ya tienes semillas apuntadas, y en un huerto compartido no se ven.
- Ganancia por cultivo: el resumen de la temporada y el PDF dicen cuánto deja cada cultivo, de más a menos. El agua y los gastos de cada parcela se reparten a partes iguales entre sus siembras, y los impuestos solo los pagan los cultivos que se venden.

## [1.11.0] - 2026-12-22

### Añadido

- El calendario de siembra se adapta al clima del huerto. Con la ciudad puesta, la app mira las heladas de los últimos cinco años en ese sitio y adelanta o retrasa los meses de cada cultivo. En Mi cuenta se puede elegir a mano clima frío, templado o cálido.
- En Siembras, el botón Repetir copia las siembras de otra temporada a la actual. Propone el mismo día del año, cambia de parcela si hace falta para rotar y avisa de lo que ya está sembrado o fuera de época. Se puede deshacer.
- Fotos en las siembras y en las cosechas, hasta 6 en cada una, desde la galería o con la cámara. Al tocar una foto se ve en grande, también las de las parcelas. En un huerto compartido las ven todos, pero solo las pone y las quita el dueño. Hay que volver a desplegar el backend; mientras tanto se guardan en el dispositivo.
- Al sembrar se puede apuntar la variedad (Raf, Cherry, Romana...), con las que ya has usado de ese cultivo a mano para elegirlas. Sale junto al nombre en las listas, el inicio y las cosechas, y se puede buscar por ella. Hay que volver a desplegar el backend; mientras tanto la variedad se guarda en el dispositivo y se sube sola después.
- La guía pasa de 23 a 50 cultivos: col, kale, remolacha, nabo, rúcula, escarola, alcachofa, apio, perejil, albahaca, maíz, boniato, espárrago y otros, cada uno con su calendario, consejo, compañeros, precio y dibujo.
- Los cultivos se reconocen también por otros nombres (repollo, batata, judías verdes) y en inglés.
- La guía, el resumen y el formulario de siembra dicen hasta qué día se puede sembrar cada cultivo, y avisan si está fuera de época o si todavía puede helar.
- Entrada y registro nuevos, con el paisaje del huerto y, en el ordenador, la pantalla partida en dos. Se puede ver la contraseña que escribes, cambiar el idioma antes de entrar y saber qué hacer si no la recuerdas.
- El registro avisa en cada campo de lo que falta, marca las reglas de la contraseña según se cumplen y lleva el cursor al primer fallo.
- Al escribir la contraseña se ve si es fácil de adivinar, tanto en el registro como al cambiarla.
- En el ordenador los formularios, la guía, el plano y los ODS se abren en una ventana centrada encima de la pantalla.
- Los botones Guardar y Cancelar y el de Volver están siempre a la vista. El campo que falta se marca en rojo y, si sales con cambios sin guardar, la app pregunta antes.
- Al sembrar salen los cultivos del mes con su dibujo para elegirlos sin escribir, y al regar hay botones con los minutos y las regaderas más habituales.
- Cada ficha de la guía lleva el dibujo de su cultivo y hay un buscador.
- Los riegos salen agrupados por día (hoy, ayer, domingo 20...) y las cosechas por mes.
- Al guardar o borrar sale un aviso. Los riegos, las cosechas y las plagas borrados se recuperan con Deshacer, y también el riego apuntado desde el inicio.
- En Parcelas hay un botón para apuntar el riego de hoy sin abrir el formulario, también con Deshacer.
- En las tablets las listas van en dos columnas.
- En el ordenador, Más y Mi cuenta aprovechan el ancho con dos columnas.

### Cambiado

- El paisaje del inicio ocupa menos en el móvil para que los botones se vean antes.

### Corregido

- Si el dispositivo se queda sin sitio, la app con cuenta en la nube quita las copias de las fotos, que siguen en la nube, para que no se pierda ningún cambio sin enviar.
- El consejo de helada mira la temperatura mínima de la noche. Antes miraba la máxima del día, así que no avisaba de casi ninguna helada.
- Importar datos guarda primero los nuevos y después quita los viejos, para no perder nada si se corta a medias.
- Si el servidor pide ir más despacio, los cambios se vuelven a mandar luego en vez de darse por rechazados, y la sesión ya no se cierra.
- Una petición que se queda colgada se corta a los 30 segundos en lugar de dejar la app esperando.
- Si la cuenta se crea pero falla el último paso del registro, se entra igual en vez de decir que ha fallado.

### Seguridad

- Actualizadas `css-select`, `css-what` y `domutils`, dependencias de los dibujos SVG con fallos de seguridad conocidos (GHSA-42h4-gpjh-8xhf y otros).
- Al sacar a alguien de un huerto compartido se anula también el código de invitación. Antes podía volver a entrar con el mismo código mientras no caducara.
- Quien entra en el huerto de otra persona ya no recibe los identificadores de sus sensores y válvulas.
- Si se quita el rol de administrador a alguien, pierde los permisos en el momento y no al caducar su sesión.
- Una cuenta borrada no se puede volver a crear sola desde otro dispositivo que siguiera con la sesión abierta.
- Los códigos de invitación caducados se borran solos de la base de datos.
- La página web para borrar la cuenta solo ejecuta su propio código (CSP con huella).
- Al cambiar la contraseña se cierra la sesión en los demás dispositivos.
- No se aceptan contraseñas fáciles de adivinar: solo números, muy repetidas, muy conocidas o que llevan el nombre de usuario.
- Al borrar la cuenta se quitan también del dispositivo las fotos, los cambios sin enviar y las copias de huertos compartidos. Al salir de un huerto ajeno se borra su copia.

## [1.10.0] - 2026-12-22

### Añadido

- Recordatorio de siembra: el inicio dice qué cultivos empiezan su época de siembra este mes, según el calendario de la guía, y quita los que ya has sembrado. Con los avisos activados llega una notificación el día 1 de cada mes.
- Huerto compartido: en Más > Huerto compartido se crea un código de invitación de 7 días para que otras personas entren en tu huerto (por ejemplo un huerto comunitario) y apunten riegos, siembras, cosechas y plagas. El dueño ve quién está y puede sacar a alguien, y cada uno puede salir cuando quiera. Necesita cuenta en la nube.
- El inicio tiene un paisaje de huerto en la cabecera que cambia con la estación, el tiempo que hace y la hora, y en él crecen tus propias plantas.
- Cada siembra se ve como semilla, brote, planta o planta lista según los días que lleva, con una barra hasta la cosecha.
- Animaciones suaves: gotas al regar, hojas y un cartel al apuntar una cosecha y un pequeño movimiento al cambiar de pantalla. Si el dispositivo pide reducir el movimiento, no salen.
- Las pantallas sin datos tienen un dibujo y el botón para empezar justo debajo. Si una búsqueda no encuentra nada, hay un botón para ver todo otra vez.
- Bienvenida con dibujos la primera vez que se abre la app.
- El plano del huerto parece un bancal de verdad: marco de madera, tierra con surcos y los cultivos dibujados encima.
- Las gráficas llevan el dibujo y el color de cada cultivo, y las cifras del resumen tienen su icono.

### Corregido

- Actualizada `plist`, una dependencia que Expo usa al compilar y que tenía un fallo de seguridad (GHSA-rwwr-mcmf-whxp).
- El rábano, la calabaza, el calabacín, el puerro y la coliflor tienen su propio dibujo; antes salían con el de otro cultivo o con un icono suelto.
- El resumen pide el tiempo una sola vez en lugar de dos, y los importes largos ya no se parten en dos líneas.

## [1.9.0] - 2026-12-17

### Añadido

- Registro de plagas y tratamientos: se apunta la plaga o enfermedad por parcela (o por planta), la fecha, el tratamiento aplicado y si funcionó. Está en Más, también en el modo sencillo, y se guarda en la nube con la misma validación que el resto.
- Textos legales completos: política de privacidad, cookies, aviso legal y condiciones de uso.
- Los cultivos tienen dibujos nuevos de Fluent Emoji en vez de los iconos de antes.
- Si la nube rechaza algún cambio, la app avisa y deja reintentarlo o descartarlo en lugar de perderlo sin decir nada.

### Corregido

- Al subir imágenes solo se aceptan fotos de verdad.
- Ningún campo de texto deja meter código.
- El beneficio de una temporada sin fecha de fin cuenta los riegos y gastos hasta hoy.
- El límite de registros por usuario también se aplica al guardar cambios, y se cuentan sin tener que leerlos todos.
- En modo local la contraseña pide lo mismo que en la nube: al menos 10 caracteres y un número.
- La nube no acepta siembras, riegos, cosechas ni plagas de parcelas o siembras que no existen.
- Al aceptar las condiciones sin conexión la app ya no deja pasar como si se hubieran aceptado: enseña el error y hay que volver a intentarlo.
- La versión de la app de escritorio (`escritorio/package.json`) se había quedado en 1.6.1. El workflow de release ahora comprueba que `app.json`, `package.json` y `escritorio/package.json` tienen la misma versión que el tag.

### Cambiado

- Los estilos de las pantallas están ordenados en hojas de estilo y Mi cuenta está partida en piezas más pequeñas, sin cambios a la vista.

### Documentación

- El README explica la release con rama y PR, porque `master` no admite push directo.
- La guía de seguridad explica por qué la web del laboratorio va por http.

## [1.8.0] - 2026-12-15

### Añadido

- La app web se publica en Amazon S3 para usarla desde el navegador sin instalar nada.
- El modo completo tiene la pestaña Más con Temporadas, Plano del huerto, Guía de cultivos, ODS, Mi cuenta y la opción de volver al modo sencillo.

### Corregido

- El modo sencillo y el completo tienen las mismas funciones: antes el Plano, la Guía y los ODS solo se veían bien desde el modo sencillo.
- Los iconos son los mismos en los dos modos y en el inicio (regar, sembrar, cosechar, guía), y las pestañas van en el mismo orden.

## [1.7.0] - 2026-12-15

### Añadido

- Entrar con Google: botón Continuar con Google en la pantalla de entrada cuando la nube lo tiene activado. Solo se pide el nombre, no el email. La primera vez hay que confirmar la edad mínima y aceptar la privacidad, y la cuenta se puede borrar sin contraseña. Hay que crear las claves en Google y volver a desplegar el backend (ver docs/entrar-con-google.md).
- Pantalla Huerto Urbano y los ODS (en Más y en Mi cuenta) con los Objetivos de Desarrollo Sostenible que cumple la app (2, 6, 10, 11, 12 y 13) y lo que aporta tu huerto: kilos de kilómetro cero, metros de zona verde y litros de agua por kilo.
- Si cambian la política de privacidad o las condiciones, la app las enseña otra vez al entrar y hay que aceptarlas para seguir.

### Cambiado

- Diseño nuevo: colores verde bosque y crema con detalles terracota, miel y agua, títulos con la letra Fraunces, tarjetas más redondeadas con sombra suave, botones y campos más grandes y un icono en cada tarjeta de las listas.
- El inicio tiene una cabecera con la fecha, los días seguidos cuidando el huerto y la temporada, y botones de colores para Regar, Sembrar, Cosechar y la Guía.
- La barra de pestañas marca la pestaña activa con una píldora y en el PC el menú lateral es verde oscuro.
- Actualizados Expo, Playwright y Electron a sus últimas versiones de mantenimiento.

### Corregido

- La política de privacidad decía que el servidor estaba en España y que no había copias de seguridad. Ahora dice la región real (Estados Unidos durante el curso, con la transferencia cubierta por el Marco de Privacidad UE-EE. UU.) y que hay una copia de recuperación de 35 días.
- El id del chat de Telegram ya no está escrito en el repositorio: desplegar.sh lo guarda en CloudShell como el token.

### Documentación

- README con las capturas del nuevo diseño, guía para activar Google, página de ODS y documentos legales revisados.

## [1.6.1] - 2026-12-14

### Seguridad

- En el móvil la sesión de la nube se guarda cifrada en el almacén seguro del sistema (Keystore en Android). Quien ya tenía la sesión abierta no tiene que volver a entrar.
- Las contraseñas nuevas tienen que tener al menos 10 caracteres y un número. Las cuentas que ya existen siguen entrando con su contraseña de siempre.
- Cada usuario puede guardar como mucho 100 fotos y 5000 registros, para que nadie llene la nube. Hay que volver a desplegar el backend.
- Los tests de GitHub solo tienen permiso de lectura. La insignia de cobertura se publica en un paso aparte.

## [1.6.0] - 2026-12-14

### Añadido

- Plano del huerto: una cuadrícula por parcela donde colocas cada cultivo. Avisa en rojo si pones juntas plantas que se llevan mal (por ejemplo tomate y patata) y sugiere buenas asociaciones para cada casilla. Está en Más (modo sencillo) y en Parcelas (modo completo), y se maneja con lector de pantalla y con teclado. Hay que volver a desplegar el backend para que el plano se guarde en la nube.
- Foto de perfil en Mi cuenta, que sale también en el inicio y en el menú de la versión de PC.
- Hasta 6 fotos por parcela, desde la galería o con la cámara del móvil. La primera sale en la tarjeta de la parcela. Las fotos se reducen antes de subirlas y se borran con la parcela o con la cuenta. Hay que volver a desplegar el backend.

### Cambiado

- La versión web y la de PC se pueden usar enteras con el teclado y con lectores de pantalla, siguiendo WCAG 2.2 AA (EN 301 549): foco bien visible, enlace para saltar al contenido, Escape cierra ventanas, la barra espaciadora marca casillas, la página dice su idioma, los iconos no se leen y los errores se anuncian solos.

### Corregido

- Después de pulsar Cosechar (o Regar o Sembrar) en el inicio, al ir a otra pestaña y volver se abría otra vez el formulario para apuntar una nueva. Ahora la pestaña se abre con la lista normal.

### Quitado

- La opción Exportar mis datos de Mi cuenta, que confundía a la gente. Quien quiera una copia de sus datos la puede pedir al correo de contacto, como explica la política de privacidad.

## [1.5.0] - 2026-12-12

### Añadido

- Modo sencillo, pensado para personas mayores y para quien empieza. Es el modo por defecto: letra grande, botones más altos y solo cinco pestañas (Inicio, Riegos, Siembras, Cosechas y Más). Se cambia a modo completo desde Más o desde Mi cuenta. Hay que volver a desplegar el backend para que se guarde en la nube.
- Inicio nuevo con cuatro botones grandes (Regar, Sembrar, Cosechar y Guía de cultivos), primeros pasos guiados para crear la parcela y la temporada, un aviso amable de riego con el botón "Ya he regado" y la lista de tus plantas.
- Racha de días seguidos apuntando algo en el huerto, para animar a usar la app cada día.
- Apartado Más con Parcelas, Temporadas, Estadísticas y dinero, Guía de cultivos y Mi cuenta.
- Icono de color para cada cultivo en Siembras y Cosechas.

### Cambiado

- Tarjetas más redondeadas y con más espacio.

## [1.4.0] - 2026-12-11

### Añadido

- Ya no hace falta saber los litros de un riego. Con manguera se ponen los minutos que estuvo abierta, con regadera cuántas regaderas y con goteo los minutos, y la app calcula los litros con los datos de la parcela (caudal de la manguera, litros de la regadera, número de goteros y litros por hora). Si sabes los litros exactos los puedes seguir escribiendo.
- Goteo automático: si una parcela tiene programador, se ponen los minutos de goteo al día y el riego se apunta solo cada día.
- Cada cosecha puede ser para consumo propio o para venta, con su precio de venta.
- Guía de cultivos para principiantes, desde la tarjeta "¿Empiezas en el huerto?" del inicio: consejos básicos (sol, riego, tierra, empezar con poco y rotar) y una ficha de cada cultivo con dificultad, meses de siembra, días hasta la cosecha, sol, agua, distancia entre plantas, hondo de maceta y un consejo. Se puede filtrar por fáciles o por lo que toca sembrar este mes, en español y en inglés.
- Sensores opcionales de humedad y válvulas de riego por parcela con Tuya Cloud: la pantalla Sensores (en Parcelas) muestra las lecturas y el historial, deja regar o cerrar la válvula, y con una humedad mínima la parcela se riega sola. Hay un modo demostración que simula los sensores sin tener hardware. La clave de Tuya se guarda cifrada y hay que volver a desplegar el backend.

### Cambiado

- El aviso de "toca regar" ya no es siempre a los 3 días. Depende de lo que piden los cultivos de la parcela y de la época del año, y no avisa de parcelas sin nada sembrado ni con goteo automático.
- El balance separa las ventas del ahorro por consumo propio (a precio de mercado). Los impuestos solo se aplican a lo que se gana vendiendo, y cada parcela puede tener su propio porcentaje (si se deja vacío, se usa el general).
- Los gastos de la parcela se pueden pagar por temporada, al mes, al año o en un pago único, y la app reparte a cada temporada la parte que le toca según sus días.
- Las cosechas de antes cuentan como consumo propio.
- El servidor acepta los campos nuevos y calcula los litros en las estadísticas del admin. Hay que volver a desplegar el backend.
- En la versión de PC, Mi cuenta se abre dentro de la ventana con el menú lateral a la vista y marcado, en vez de tapar toda la pantalla.
- Accesibilidad: los botones y pestañas tienen nombre para TalkBack y VoiceOver, los errores se anuncian al aparecer y la pestaña "Temp." se lee como "Temporadas".
- Con la letra grande del móvil los botones, chips y campos crecen en vez de cortar el texto, y la barra de pestañas no se desborda.
- Los bordes de campos, botones y chips tienen más contraste en el tema claro y en el oscuro.
- Los estados ya no dependen solo del color: el riego de las parcelas y la cosecha de las siembras llevan un icono (bien, aviso o mal) y la comparación con la temporada anterior marca con un pulgar si ha ido mejor o peor.

## [1.3.0] - 2026-12-10

### Cambiado

- En pantallas anchas (la versión de PC o una ventana del navegador de 1000 px o más) la app ya no se ve como un móvil estirado: el menú pasa a una barra lateral, el inicio se reparte en dos columnas y las listas de parcelas, siembras, riegos, cosechas y temporadas se muestran en dos o tres columnas.
- En el PC las filas de botones (temporadas, gráficas y filtros) bajan a otra línea en vez de cortarse, porque con el ratón no se pueden arrastrar de lado.
- La barra de desplazamiento sigue el tema claro u oscuro de la app.
- La opción de apariencia "Como el móvil" pasa a llamarse "Como el sistema" y los textos que hablaban de la pestaña "Temp." dicen "Temporadas".
- En el móvil todo sigue igual.

## [1.2.1] - 2026-12-03

### Cambiado

- Los textos en español de la app llevan tildes, eñes y signos de apertura de pregunta. También los avisos legales, los errores de la API y la página para borrar la cuenta. El inglés no cambia.
- Los nombres de cultivos del calendario y de los precios del admin salen con acento (calabacín, judía verde, brócoli...).
- Las temperaturas del tiempo se muestran en °C.
- Documentación revisada y puesta al día, con capturas nuevas.

## [1.2.0] - 2026-12-03

### Cambiado

- El inicio compara la temporada elegida con la anterior (siembras, kilos, agua y beneficio) justo debajo del beneficio. Antes era una pantalla aparte en Temporadas.
- Exportar mis datos pasa a la tarjeta de Privacidad y descarga un archivo JSON. Se mantiene porque es el derecho de portabilidad del RGPD.
- Las alarmas del servidor llegan por Telegram en vez de por correo.

### Quitado

- Restaurar una copia pegando el texto: los datos ya se guardan en la nube con la cuenta.
- Exportar siembras, riegos y cosechas a CSV: el balance de cada temporada se descarga en PDF.
- La pantalla Comparar temporadas, que ahora está dentro del inicio.

## [1.1.2] - 2026-12-03

### Nuevo

- Icono propio de la app: un brote sobre un bancal de tierra con el verde de la app. Incluye icono adaptable y monocromo de Android y favicon para la web.
- Pantalla de carga con el icono, en claro y en oscuro.
- Versión de escritorio para Windows: instalador .exe con acceso directo, la misma cuenta y los mismos datos en la nube que el móvil.
- El Release de cada versión trae el APK y el instalador de Windows.

## [1.1.1] - 2026-12-03

### Arreglado

- El APK se conecta a la nube: el login con las cuentas de Cognito ya funciona. Antes se compilaba sin la dirección de la API y entraba en modo local.

## [1.1.0] - 2026-12-03

### Nuevo

- APK de Android firmado en cada versión publicada en GitHub Releases, generado solo con GitHub Actions al subir un tag.
- Gráfica de agua por mes, litros por m2 en cada parcela y total con el coste del agua.
- Tamaño del texto en Mi cuenta: normal, grande o muy grande.
- Pruebas de principio a fin con Playwright (`npm run e2e`), también en GitHub Actions.

### Cambiado

- El modo oscuro también se aplica a la barra y al fondo del sistema en Android (expo-system-ui).
- Accesibilidad: rol y nombre en todos los botones, etiqueta en todos los campos, encabezados marcados y más contraste en los colores gris y naranja del tema claro.
- Seguridad: la API rechaza campos con nombres raros y rutas mal codificadas, lleva cabeceras de seguridad y limita las peticiones por segundo. Dependencias sin vulnerabilidades en produccion.
- Más tests: cuentas locales, exportar archivos, PDF, ubicación, calendario, aviso legal y seguridad de la API.
- Precios reales: mayorista de Mercamadrid (Mercasa) y en origen del Ministerio de Agricultura, con su fuente y su fecha en la pantalla de admin. Los precios que el admin no había tocado se actualizan solos.

## [1.0.0] - 2026-11-26

### Nuevo

- Rotación de cultivos: al sembrar avisa si en esa parcela hubo la misma familia la temporada anterior.
- Plantas amigas y enemigas: al sembrar dice si el cultivo se lleva bien o mal con lo que ya hay en la parcela.
- La lluvia de los últimos 3 días cuenta como riego en las parcelas al aire libre (5 mm o más).
- Exportar siembras, riegos y cosechas a Excel (CSV).
- Avisos de riego en el móvil a las 9:00 si una parcela lleva 3 días o más sin regar.
- Comparar dos temporadas: kilos, agua, ingresos, gastos, beneficio y cultivo estrella.
- Panel de filtros por temporada, parcela, verdura y método de riego.
- Balance de la temporada en PDF.
- Guía de bienvenida de tres pasos.
- Modo oscuro y gráficas en el inicio.

### Cambiado

- Riegos y cosechas empiezan filtrados por la temporada actual, igual que las siembras.
- Las fechas usan la hora del móvil en vez de la hora UTC.
- La zona segura de la pantalla usa react-native-safe-area-context.

### Arreglado

- Mi cuenta ya no se cierra al cambiar el idioma o el tema.
- Los avisos de riego se quitan al cerrar sesión o borrar la cuenta.
- Los datos de ejemplo ya no repiten riegos el mismo día.

## [0.9.0] - 2026-11-25

### Nuevo

- Temporadas, parcelas, siembras, riegos y cosechas con buscador.
- Calendario de cultivos con fecha de cosecha estimada y qué sembrar cada mes.
- Previsión del tiempo con Open-Meteo y consejo de riego.
- Cálculo del beneficio por temporada y por parcela.
- Usuarios con contraseña con sal, modo administrador y precios de mercado.
- Español e inglés.
- Privacidad y cumplimiento del RGPD: política, aviso legal, exportar y borrar la cuenta.
- Copia de seguridad para exportar y restaurar los datos.
- Tests con Jest.
