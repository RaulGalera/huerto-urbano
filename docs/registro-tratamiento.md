# Registro de actividades de tratamiento

Este es el registro que pide el articulo 30 del RGPD. Explica que datos personales trata la app Huerto Urbano, para que, donde se guardan y cuanto tiempo. Esta hecho mirando lo que guarda de verdad la app (src/) y la API (backend/). Ultima revision: 01/12/2026.

## Responsable

Huerto Urbano, proyecto de 2 DAM. Contacto para cualquier tema de privacidad: el email que sale en src/legal.js y en la pantalla Privacidad y aviso legal de la app. No hay delegado de proteccion de datos porque no es obligatorio en este caso (no se tratan datos a gran escala ni datos sensibles).

## Tratamiento 1: cuenta de usuario

Para que: crear la cuenta, iniciar sesion y saber de quien son los datos del huerto.

Base legal: ejecucion del servicio que pide el usuario al registrarse (art. 6.1.b RGPD).

Personas afectadas: usuarios registrados de la app, con 14 anos o mas.

Datos: nombre de usuario, nombre que se muestra, contrasena (solo la guarda Cognito, cifrada, nunca nuestra tabla), rol (usuario o admin), fecha de alta, version de los textos legales aceptados y fecha en que se aceptaron, idioma y preferencias de la app (tema, tamano de letra, avisos, si ya vio la bienvenida). No se pide email, telefono ni fecha de nacimiento.

Donde: Amazon Cognito (usuario y contrasena) y DynamoDB (perfil, fila PERFIL). En el movil, AsyncStorage guarda la sesion y una copia del perfil para usar la app sin conexion.

Cuanto tiempo: mientras la cuenta exista. Al borrarla se borra en el momento de Cognito y de DynamoDB.

## Tratamiento 2: datos del huerto

Para que: que el usuario apunte su trabajo en el huerto y vea resumenes, graficas y el beneficio.

Base legal: ejecucion del servicio (art. 6.1.b RGPD).

Personas afectadas: usuarios registrados.

Datos: temporadas, parcelas (nombre, metros, ubicacion escrita por el usuario, si es al aire libre, gastos, notas), siembras, riegos, cosechas y los ajustes de la app (por ejemplo la ciudad elegida para el tiempo). No son datos sensibles, pero las notas y la ubicacion de la parcela las escribe el usuario libremente, asi que se tratan como datos personales.

Donde: DynamoDB, filas con la clave del usuario (U#id). En el movil, AsyncStorage guarda una copia y la cola de cambios pendientes cuando no hay conexion.

Cuanto tiempo: mientras la cuenta exista. Se borran con la cuenta. La tabla no tiene copias de seguridad, asi que no queda nada despues.

## Tratamiento 3: ubicacion para el tiempo

Para que: mostrar el tiempo y avisar de lluvias en la zona del huerto.

Base legal: consentimiento (art. 6.1.a RGPD). Solo se usa si el usuario pulsa "Usar mi ubicacion (GPS)" o escribe una ciudad, y puede quitar el permiso en los ajustes del movil.

Datos: coordenadas aproximadas o el nombre de la ciudad.

Donde: se mandan a Open-Meteo para pedir el tiempo. Open-Meteo no recibe el nombre del usuario ni ningun identificador de la cuenta. El lugar elegido (nombre y coordenadas) se guarda en los ajustes del usuario para no tener que pedirlo cada vez.

Cuanto tiempo: mientras la cuenta exista o hasta que el usuario cambie el lugar.

## Tratamiento 4: administracion de la app

Para que: que el administrador cambie precios, agua e impuestos, vea estadisticas y gestione usuarios (cambiar rol o borrar cuentas).

Base legal: interes legitimo en mantener el servicio funcionando (art. 6.1.f RGPD).

Datos: el administrador ve el perfil de cada usuario (usuario, nombre, rol, fecha de alta, idioma, preferencias y version legal aceptada), cuantas parcelas tiene cada uno y totales de toda la app (parcelas, siembras, kilos y litros). No ve la contrasena, ni las notas, ni el detalle del huerto de cada usuario.

Donde: DynamoDB, a traves de la API. Solo pueden entrar usuarios del grupo admin de Cognito.

## Tratamiento 5: registros de errores

Para que: encontrar y arreglar fallos de la API.

Base legal: interes legitimo (art. 6.1.f RGPD).

Datos: solo el tipo de error y los datos tecnicos de la peticion que guarda AWS. La API no escribe nombres, usuarios ni datos del huerto en los logs.

Donde: Amazon CloudWatch Logs.

Cuanto tiempo: 90 dias, se borran solos (RetentionInDays: 90 en backend/template.yaml).

## Encargados y destinatarios

Amazon Web Services (Cognito, API Gateway, Lambda, DynamoDB y CloudWatch) es el encargado del tratamiento. Su contrato de encargado (DPA) va incluido en las condiciones de AWS. Open-Meteo solo recibe coordenadas o el nombre de una ciudad, sin datos de la cuenta. No se ceden datos a nadie mas, no hay publicidad, ni analitica, ni IA.

## Transferencias internacionales

En el AWS Academy Learner Lab del curso la API esta en us-east-1 (Estados Unidos), solo con datos de prueba. Para publicar la app de verdad se despliega en la UE (eu-south-2 Espana o eu-west-1 Irlanda) y entonces no hay transferencias fuera del Espacio Economico Europeo para los datos de la cuenta y del huerto.

## Medidas de seguridad

Todo va por HTTPS. DynamoDB tiene el cifrado en reposo activado. Las contrasenas las gestiona Cognito (minimo 8 caracteres y un numero). Cada peticion lleva un token JWT que caduca en 1 hora y la API saca el usuario del token, asi que nadie puede leer datos de otro. Las rutas de admin comprueban el grupo admin. La API valida cada campo y limita el tamano de lo que se guarda. No hay claves en el repositorio. Los logs no llevan datos personales y se borran a los 90 dias.

## Derechos de los usuarios

Ver y corregir sus datos en Mi cuenta. Descargarlos en JSON con Exportar mis datos (GET /yo/datos). Borrar la cuenta y todos los datos desde la app (DELETE /yo) o desde la web /borrar-cuenta sin tener la app. Para oponerse, limitar el tratamiento o cualquier duda, escribir al email de contacto. Se responde en un mes como mucho. Tambien pueden reclamar ante la AEPD (www.aepd.es).
