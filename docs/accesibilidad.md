# Accesibilidad

Huerto Urbano sigue las pautas WCAG 2.2 nivel AA, que son las que pide la norma europea EN 301 549 (la que usan la Ley 11/2023 y el Acta Europea de Accesibilidad). Esta página explica qué se ha hecho y cómo se comprueba.

## Uso solo con teclado (versión web y PC)

- Toda la app se usa con el teclado: Tab y Mayús+Tab para moverse, Intro para pulsar botones y pestañas, la barra espaciadora para botones, casillas y opciones de los filtros, y Escape para cerrar formularios, filtros, el calendario y las ventanas de aviso.
- Lo que tiene el foco se ve con un borde verde de 3 px, también en los campos de texto.
- El primer Tab muestra el enlace "Saltar al contenido", que lleva directo a la pantalla sin pasar por el menú.
- Al abrir un formulario o una ventana, el foco entra en ella y no se escapa a lo de detrás hasta cerrarla.

## Personas ciegas o con poca visión (lectores de pantalla)

- La página dice su idioma (`lang="es"` o `lang="en"`), así NVDA, JAWS, VoiceOver o TalkBack leen con la voz correcta.
- Zonas marcadas: menú principal (navegación) y contenido principal, y cada pantalla tiene un título de nivel 1.
- Todos los botones tienen rol y nombre. Los iconos son decorativos y el lector no los lee.
- Las pestañas dicen cuál está elegida, las opciones tipo chip dicen si están pulsadas, las casillas si están marcadas, y los desplegables si están abiertos.
- Cada campo tiene su etiqueta, también la fecha y los desplegables.
- En la entrada, el registro y los formularios, el campo que falla queda marcado (también para el lector) y el cursor va a él.
- Los errores se leen solos al aparecer y los mensajes de "guardado" se anuncian sin cortar lo que se está leyendo.
- Contraste de 4,5:1 o más en el tema claro y en el oscuro, y tamaño de letra ajustable. La paleta del rediseño (verde bosque, crema, terracota, miel y agua) se eligió comprobando cada pareja de colores, también los números de los ODS sobre su color.

## Equivocarse sin miedo

- Los riegos, las cosechas y las plagas borrados se recuperan con Deshacer durante 9 segundos. Lo demás pide confirmación antes de borrar.
- Un formulario con cambios pregunta antes de cerrarse.
- La contraseña se puede ver mientras se escribe.

## Personas a las que les molesta el movimiento

- Si el móvil o el ordenador tiene activado reducir movimiento, la app no anima nada.
- Ninguna animación dura más de 5 segundos ni se repite sin parar, y los dibujos no se leen con el lector de pantalla.

## Personas sordas o con poca audición

- La app no tiene vídeos, audios ni avisos que sean solo sonido. Todo lo que pasa se ve en pantalla con texto.
- Los avisos de riego son notificaciones con texto, y el móvil puede mostrarlas con vibración o con el flash según sus ajustes de accesibilidad.

## Cómo se comprueba

- `e2e/accesibilidad.spec.js`: pasa axe-core (reglas WCAG 2.0, 2.1 y 2.2 A y AA) por la entrada, el registro, las pantallas principales, Mi cuenta y el inicio y los ODS en modo claro y oscuro, las pantallas con datos (siembras, plano, calendario del año, cuánto siembro, diario, logros y variedades), crea una parcela usando solo el teclado, marca casillas con la barra espaciadora y cierra un formulario con Escape. Corre en GitHub Actions en cada pull request.
- `__tests__/accesibilidad.test.js`: contraste de colores, tamaño de botones y casillas (44 px como mínimo), que todos los botones tengan rol y que la web marque el idioma.

## Contacto

Si alguien encuentra un problema de accesibilidad puede escribir al correo de contacto que aparece en Privacidad y aviso legal.
