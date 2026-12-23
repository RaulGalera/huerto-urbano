# Cumplimiento legal de Huerto Urbano

Este documento resume qué leyes afectan a la app, qué hace ya la app para cumplirlas y cómo lo cumple la API REST en AWS.

## Leyes y normas que se aplican

- RGPD (Reglamento UE 2016/679) y LOPDGDD (Ley Orgánica 3/2018): protección de datos personales.
- LSSI (Ley 34/2002): servicios de la sociedad de la información, aviso legal con los datos del responsable.
- Ley 11/2023 y Acta Europea de Accesibilidad (obligatoria desde el 28/06/2025 para muchos productos y servicios digitales). Las microempresas de servicios están exentas, pero la app sigue las pautas WCAG 2.2 AA (EN 301 549) igualmente. Ver [accesibilidad.md](accesibilidad.md).
- Normas de Google Play y App Store: política de privacidad, borrar la cuenta desde la app y desde una web, formulario de seguridad de datos.

## Qué hace ya la app

- Registro con dos casillas obligatorias: tener 14 años o más (edad mínima en España según la LOPDGDD) y aceptar la política de privacidad y las condiciones. Se guarda la versión de los textos y la fecha en que se aceptaron. Quien entra con Google marca las mismas casillas la primera vez, y si la versión de los textos cambia (`VERSION_LEGAL` en `src/legal.js`) la app las vuelve a pedir a todos al entrar.
- Pantalla "Privacidad y aviso legal" con política de privacidad, aviso legal, condiciones de uso y accesibilidad, en español e inglés. Se abre desde el login y desde Mi cuenta (como mucho dos toques).
- Derechos del usuario dentro de la app: ver y corregir sus datos (nombre, contraseña, idioma), pedir una copia por correo (portabilidad) y borrar la cuenta con todos sus datos (Borrar mi cuenta, pide la contraseña; con Google no hace falta).
- Entrar con Google (opcional): solo se pide el nombre (ámbito `profile`), no el email. Google es responsable de su parte del inicio de sesión. Detalle en [entrar-con-google.md](entrar-con-google.md).
- Ubicación: ya no se pide al abrir la app. Solo se pide si el usuario pulsa "Usar mi ubicación (GPS)". A Open-Meteo solo le llegan coordenadas, nunca el nombre.
- Contraseñas guardadas con sal aleatoria y 2000 vueltas de SHA-256. Las cuentas antiguas se pasan al formato nuevo solas al iniciar sesión.
- No hay publicidad, ni analítica, ni SDK de terceros, ni IA. La letra Fraunces va dentro de la app y no se pide a Google Fonts, así que no se manda la IP a nadie al abrirla.
- Accesibilidad: los botones que solo tienen icono llevan nombre para lectores de pantalla, las casillas se anuncian como casillas y los textos respetan el tamaño de letra del sistema.

## Qué falta antes de publicar

- Poner en la ficha de Google Play la URL de la página `/borrar-cuenta` de la API cuando este desplegada en la UE.
- Rellenar el formulario de seguridad de datos de Google Play Console y la etiqueta de privacidad de App Store.

## Cómo lo cumple la API REST en AWS

La API está en `backend/` y se monta con AWS SAM.

- Región: en el AWS Academy Learner Lab del curso solo se puede usar us-east-1, y la política de privacidad lo dice. La transferencia a EE. UU. está cubierta por el Marco de Privacidad de Datos UE-EE. UU. (Amazon está adherida) y por las cláusulas contractuales tipo del DPA de AWS. Para publicar de verdad se despliega igual en la UE, España (eu-south-2) o Irlanda (eu-west-1), cambiando solo la región. AWS es el encargado del tratamiento y nosotros el responsable.
- Todo por HTTPS con API Gateway.
- DynamoDB con cifrado en reposo activado.
- Contraseñas en Amazon Cognito, nunca en nuestra tabla. Mínimo 10 caracteres y un número. No se pide email (minimización de datos).
- Token JWT de Cognito que caduca en 1 hora. Cada ruta saca el usuario del token, nunca de lo que manda la app, así que nadie puede leer datos de otro.
- `DELETE /yo` borra la cuenta de Cognito y todos los datos. La tabla tiene recuperación a un momento anterior (PITR) de 35 días para arreglar fallos: los datos borrados siguen en esa copia como mucho 35 días y luego desaparecen. Así lo dice la política de privacidad.
- `GET /yo/datos` devuelve todos los datos en JSON. La app lo usa para cargarlos y sirve para atender por correo las peticiones de portabilidad.
- Página web pública `/borrar-cuenta` para borrar la cuenta sin tener la app instalada, como pide Google Play.
- Logs de CloudWatch que se borran solos a los 90 días y sin datos personales (solo el tipo de error).
- Las alarmas de CloudWatch llegan al responsable por Telegram y solo llevan el nombre de la alarma, su estado y la hora, sin datos de usuarios.
- Ninguna clave en el repositorio. En la app solo van la URL de la API y el id del cliente de Cognito, que son públicos, en un `.env` que no se sube.
- Registro de actividades de tratamiento (art. 30 RGPD) en [registro-tratamiento.md](registro-tratamiento.md): qué datos se tratan, para qué, dónde y cuánto tiempo.

## Revisión del 15/12/2026

- La política decía que el servidor estaba en eu-south-2 y que no había copias de seguridad. Se corrigió: el servidor del curso está en us-east-1 y la tabla tiene PITR de 35 días.
- Se añadió el inicio con Google a la política y al registro de tratamiento.
- El id del chat de Telegram estaba escrito en `backend/desplegar.sh`; ahora se guarda en CloudShell como el token.
- Se añadió la pantalla de ODS ([ods.md](ods.md)).

## Revisión del 17/12/2026

Se repasaron las normas de datos de usuario de Google Play, la guía 5.1.1 de App Store y la nota técnica de la AEPD sobre apps, y se completaron los textos legales (`VERSION_LEGAL` pasa a 2026-12-17, así que todos los usuarios los vuelven a aceptar al entrar):

- Política de privacidad: permisos del móvil (cámara, galería, avisos y GPS) y para qué se usa cada uno, consentimiento como base legal de lo opcional, fotos sin metadatos, sensores Tuya, con quién se comparten los datos, medidas de seguridad y aviso de brechas en 72 horas, registros de errores 90 días, lista completa de derechos, plazo de respuesta de un mes, página web para borrar la cuenta y aviso de cambios.
- Nueva sección de almacenamiento en el dispositivo y cookies: no hay cookies de terceros, solo almacenamiento técnico (art. 22.2 LSSI).
- Aviso legal: titular, normas de las tiendas y licencias de terceros (iconos MIT, letra SIL OFL, datos de Open-Meteo CC BY 4.0).
- Condiciones de uso: normas de contenido (solo fotos propias, nada de código ni archivos que no sean fotos), los datos son del usuario, uso prohibido y bloqueo, riego automático sin garantía, disponibilidad del servicio, baja gratuita y ley aplicable.
- La app y la API ya rechazan archivos que no son fotos y textos con código, como dicen las condiciones.

## Fuentes

- AEPD, nota técnica sobre apps móviles: https://www.aepd.es/guias/nota-tecnica-apps-moviles.pdf
- AEPD, consentimiento de menores: https://www.aepd.es/infografias/infografia-consentimiento-menores.pdf
- Google Play, borrado de cuentas: https://support.google.com/googleplay/android-developer/answer/13327111
- AWS, DPA y RGPD: https://docs.aws.amazon.com/es_es/whitepapers/latest/navigating-gdpr-compliance/aws-data-processing-addendum-dpa.html
- Ley 11/2023 (BOE): https://boe.es/boe/dias/2023/05/09/pdfs/BOE-A-2023-11022.pdf
- Marco de Privacidad de Datos UE-EE. UU.: https://www.dataprivacyframework.gov/
- Google Play, política de datos de usuario: https://support.google.com/googleplay/android-developer/answer/10144311
- App Store, guía 5.1.1 y borrado de cuentas: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- Cognito con Google: https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-social-idp.html

## Huerto compartido (17/12/2026)

Al añadir el huerto compartido se actualizó la política de privacidad (`VERSION_LEGAL` pasa a 2026-12-17.2, así que se vuelve a pedir aceptarla) y el registro de tratamiento ([registro-tratamiento.md](registro-tratamiento.md), tratamiento 2 bis):

- Es opcional y se basa en el consentimiento: solo se comparte si el dueño crea un código y otra persona lo usa.
- Se explica qué ve cada uno (el miembro ve los datos del huerto y el nombre del dueño; el dueño ve el nombre de los miembros) y qué no se comparte (perfil, ajustes, ubicación del tiempo y sensores).
- Se puede cortar en cualquier momento (quitar el código, sacar a alguien o salir) y al borrar la cuenta se quita de todos los huertos.
- Minimización: los miembros no pueden cambiar parcelas ni temporadas, y el código caduca a los 7 días.

## Probar sin cuenta (22/12/2026)

Se puede usar la app sin registrarse. Los datos se quedan en el dispositivo y no llegan al servidor, así que no hay tratamiento por nuestra parte hasta que la persona crea una cuenta y deja marcado que quiere llevárselos. Se añadió a la política de privacidad (`VERSION_LEGAL` pasa a 2026-12-22.2 y se vuelve a pedir aceptarla).

## Fotos en siembras y cosechas (22/12/2026)

Las fotos se pueden poner también en siembras y cosechas, y en un huerto compartido las ven los miembros. Se actualizó la política de privacidad (`VERSION_LEGAL` pasa a 2026-12-22.1 y se vuelve a pedir aceptarla) y los tratamientos 2 y 2 bis del registro. Los miembros no pueden poner ni quitar fotos, así que nadie guarda fotos en la cuenta de otra persona.

## Clima del huerto (22/12/2026)

Para ajustar las fechas de siembra se piden a Open-Meteo las temperaturas de los últimos cinco años de la ciudad elegida. Se mandan las mismas coordenadas que ya se usaban para el tiempo, sin nombre ni cuenta, y solo si la persona ha puesto una ubicación. Como cambia para qué se usa la ubicación, se actualizó la política de privacidad (`VERSION_LEGAL` pasa a 2026-12-22 y se vuelve a pedir aceptarla) y el tratamiento 3 del registro.
