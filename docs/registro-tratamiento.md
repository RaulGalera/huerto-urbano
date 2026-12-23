# Registro de actividades de tratamiento

Este es el registro que pide el artículo 30 del RGPD. Explica qué datos personales trata la app Huerto Urbano, para qué, dónde se guardan y cuánto tiempo. Está hecho mirando lo que guarda de verdad la app (src/) y la API (backend/). Última revisión: 22/12/2026.

## Responsable

Huerto Urbano, proyecto de 2 DAM. Contacto para cualquier tema de privacidad: el email que sale en src/legal.js y en la pantalla Privacidad y aviso legal de la app. No hay delegado de protección de datos porque no es obligatorio en este caso (no se tratan datos a gran escala ni datos sensibles).

## Tratamiento 1: cuenta de usuario

Para qué: crear la cuenta, iniciar sesión y saber de quién son los datos del huerto.

Base legal: ejecución del servicio que pide el usuario al registrarse (art. 6.1.b RGPD).

Personas afectadas: usuarios registrados de la app, con 14 años o más.

Datos: nombre de usuario, nombre que se muestra, contraseña (solo la guarda Cognito, cifrada, nunca nuestra tabla), rol (usuario o admin), fecha de alta, versión de los textos legales aceptados y fecha en que se aceptaron, idioma y preferencias de la app (tema, tamaño de letra, avisos, si ya vio la bienvenida). No se pide email, teléfono ni fecha de nacimiento. Si la persona entra con Google, Cognito guarda además el identificador de su cuenta de Google y el perfil lleva `proveedor: google`; de Google solo se recibe el nombre.

Dónde: Amazon Cognito (usuario y contraseña) y DynamoDB (perfil, fila PERFIL). En el móvil, AsyncStorage guarda la sesión y una copia del perfil para usar la app sin conexión.

Cuánto tiempo: mientras la cuenta exista. Al borrarla se borra en el momento de Cognito y de DynamoDB.

## Tratamiento 2: datos del huerto

Para qué: que el usuario apunte su trabajo en el huerto y vea resúmenes, gráficas y el beneficio.

Base legal: ejecución del servicio (art. 6.1.b RGPD).

Personas afectadas: usuarios registrados.

Datos: temporadas, parcelas (nombre, metros, ubicación escrita por el usuario, si es al aire libre, gastos, notas), siembras, riegos, cosechas, plagas y tratamientos, las semillas que tiene, las fotos que el usuario elige para su perfil, sus parcelas, sus siembras o sus cosechas y los ajustes de la app (por ejemplo la ciudad elegida para el tiempo). Las fotos se reducen en el móvil antes de subirlas y solo las ven su dueño y las personas que invite a su huerto (la de perfil, solo el dueño). Pueden salir personas o lugares, así que se tratan como datos personales y se borran al quitarlas, al borrar la parcela, la siembra o la cosecha, o al borrar la cuenta. No son datos sensibles, pero las notas y la ubicación de la parcela las escribe el usuario libremente, así que se tratan como datos personales.

Dónde: DynamoDB, filas con la clave del usuario (U#id). En el móvil, AsyncStorage guarda una copia y la cola de cambios pendientes cuando no hay conexión.

Cuánto tiempo: mientras la cuenta exista. Se borran con la cuenta. La copia de recuperación de la tabla (PITR) los guarda como mucho 35 días más y después desaparecen.

## Tratamiento 2 bis: huerto compartido

Para qué: que varias personas lleven juntas un huerto (por ejemplo un huerto comunitario o familiar).

Base legal: consentimiento (art. 6.1.a RGPD). Solo pasa si el dueño crea un código y se lo da a alguien, y esa persona lo escribe. Cualquiera de los dos puede cortarlo cuando quiera (quitar el código, sacar a alguien o salir).

Personas afectadas: el dueño del huerto y las personas que invita.

Datos: el dueño ve el nombre que se muestra de cada miembro y la fecha en que entró; el miembro ve el nombre del dueño. Los miembros ven los datos del huerto del dueño (temporadas, parcelas con su plano, siembras, riegos, cosechas y plagas, con sus fotos) y pueden apuntar riegos, siembras, cosechas y plagas. No ven el perfil, los ajustes, la ubicación del tiempo, los sensores ni las semillas del dueño, y no pueden cambiar parcelas ni temporadas ni poner o quitar fotos. Lo que apunta un miembro se guarda en el huerto del dueño.

Dónde: DynamoDB. En la partición del dueño, filas MIEMBRO#id e INVITACION; en la del miembro, HUERTO#id; el código en INV#código. En el móvil del miembro, AsyncStorage guarda una copia del huerto compartido para usarlo sin conexión.

Cuánto tiempo: el código caduca a los 7 días. La relación dura hasta que alguien la corta o borra su cuenta; al borrar una cuenta se quitan sus filas de compartir en todos los huertos. Los registros que un miembro apuntó en el huerto del dueño se quedan allí, porque son datos del huerto del dueño.

## Tratamiento 3: ubicación para el tiempo

Para qué: mostrar el tiempo, avisar de lluvias en la zona del huerto y ajustar las fechas de siembra a su clima.

Base legal: consentimiento (art. 6.1.a RGPD). Solo se usa si el usuario pulsa "Usar mi ubicación (GPS)" o escribe una ciudad, y puede quitar el permiso en los ajustes del móvil.

Datos: coordenadas aproximadas o el nombre de la ciudad.

Dónde: se mandan a Open-Meteo para pedir el tiempo y las temperaturas de los últimos cinco años. Open-Meteo no recibe el nombre del usuario ni ningún identificador de la cuenta. El lugar elegido (nombre y coordenadas) se guarda en los ajustes del usuario para no tener que pedirlo cada vez.

Cuánto tiempo: mientras la cuenta exista o hasta que el usuario cambie el lugar.

## Tratamiento 4: administración de la app

Para qué: que el administrador cambie precios, agua e impuestos, vea estadísticas y gestione usuarios (cambiar rol o borrar cuentas).

Base legal: interés legítimo en mantener el servicio funcionando (art. 6.1.f RGPD).

Datos: el administrador ve el perfil de cada usuario (usuario, nombre, rol, fecha de alta, idioma, preferencias y versión legal aceptada), cuántas parcelas tiene cada uno y totales de toda la app (parcelas, siembras, kilos y litros). No ve la contraseña, ni las notas, ni el detalle del huerto de cada usuario.

Dónde: DynamoDB, a través de la API. Solo pueden entrar usuarios del grupo admin de Cognito.

## Tratamiento 5: registros de errores

Para qué: encontrar y arreglar fallos de la API.

Base legal: interés legítimo (art. 6.1.f RGPD).

Datos: solo el tipo de error y los datos técnicos de la petición que guarda AWS. La API no escribe nombres, usuarios ni datos del huerto en los logs.

Dónde: Amazon CloudWatch Logs.

Cuánto tiempo: 90 días, se borran solos (RetentionInDays: 90 en backend/template.yaml).

## Encargados y destinatarios

Amazon Web Services (Cognito, API Gateway, Lambda, DynamoDB y CloudWatch) es el encargado del tratamiento. Si la persona elige entrar con Google, Google LLC interviene como responsable independiente de su propio inicio de sesión. Su contrato de encargado (DPA) va incluido en las condiciones de AWS. Open-Meteo solo recibe coordenadas o el nombre de una ciudad, sin datos de la cuenta. Si el usuario conecta sensores o válvulas, Tuya Cloud recibe el id de sus dispositivos y las órdenes de riego; las claves de Tuya se guardan cifradas. Las alarmas de la API llegan al responsable por Telegram y solo llevan el nombre de la alarma, su estado y la hora, sin datos de usuarios. No se ceden datos a nadie más, no hay publicidad, ni analítica, ni IA.

## Transferencias internacionales

En el AWS Academy Learner Lab del curso la API está en us-east-1 (Estados Unidos), solo con datos de prueba. Esa transferencia está cubierta por el Marco de Privacidad de Datos UE-EE. UU., al que Amazon está adherida, y por las cláusulas contractuales tipo del DPA de AWS, y la política de privacidad lo explica. Para publicar la app de verdad se despliega en la UE (eu-south-2 España o eu-west-1 Irlanda) y entonces no hay transferencias fuera del Espacio Económico Europeo para los datos de la cuenta y del huerto.

## Medidas de seguridad

Todo va por HTTPS. DynamoDB tiene el cifrado en reposo activado. Las contraseñas las gestiona Cognito (mínimo 10 caracteres y un número). Cada petición lleva un token JWT que caduca en 1 hora y la API saca el usuario del token, así que nadie puede leer datos de otro, salvo los huertos a los que le han invitado: la API comprueba en cada petición que es miembro de ese huerto y solo deja apuntar riegos, siembras, cosechas y plagas. Los códigos de invitación tienen 8 caracteres al azar, caducan a los 7 días y hay un máximo de 10 intentos fallidos al día por usuario. Las rutas de admin comprueban el grupo admin. La API valida cada campo y limita el tamaño de lo que se guarda. No hay claves en el repositorio. Los logs no llevan datos personales y se borran a los 90 días.

## Derechos de los usuarios

Ver y corregir sus datos en Mi cuenta. Pedir una copia de sus datos en JSON escribiendo al email de contacto (portabilidad). Borrar la cuenta y todos los datos desde la app (DELETE /yo) o desde la web /borrar-cuenta sin tener la app. Para oponerse, limitar el tratamiento o cualquier duda, escribir al email de contacto. Se responde en un mes como mucho. También pueden reclamar ante la AEPD (www.aepd.es).
