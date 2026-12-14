# Cumplimiento legal de Huerto Urbano

Este documento resume qué leyes afectan a la app, qué hace ya la app para cumplirlas y cómo lo cumple la API REST en AWS.

## Leyes y normas que se aplican

- RGPD (Reglamento UE 2016/679) y LOPDGDD (Ley Orgánica 3/2018): protección de datos personales.
- LSSI (Ley 34/2002): servicios de la sociedad de la información, aviso legal con los datos del responsable.
- Ley 11/2023 y Acta Europea de Accesibilidad (obligatoria desde el 28/06/2025 para muchos productos y servicios digitales). Las microempresas de servicios están exentas, pero la app sigue las pautas WCAG 2.2 AA (EN 301 549) igualmente. Ver [accesibilidad.md](accesibilidad.md).
- Normas de Google Play y App Store: política de privacidad, borrar la cuenta desde la app y desde una web, formulario de seguridad de datos.

## Qué hace ya la app

- Registro con dos casillas obligatorias: tener 14 años o más (edad mínima en España según la LOPDGDD) y aceptar la política de privacidad y las condiciones. Se guarda la versión de los textos y la fecha en que se aceptaron.
- Pantalla "Privacidad y aviso legal" con política de privacidad, aviso legal, condiciones de uso y accesibilidad, en español e inglés. Se abre desde el login y desde Mi cuenta (como mucho dos toques).
- Derechos del usuario dentro de la app: ver y corregir sus datos (nombre, contraseña, idioma), pedir una copia por correo (portabilidad) y borrar la cuenta con todos sus datos (Borrar mi cuenta, pide la contraseña).
- Ubicación: ya no se pide al abrir la app. Solo se pide si el usuario pulsa "Usar mi ubicación (GPS)". A Open-Meteo solo le llegan coordenadas, nunca el nombre.
- Contraseñas guardadas con sal aleatoria y 2000 vueltas de SHA-256. Las cuentas antiguas se pasan al formato nuevo solas al iniciar sesión.
- No hay publicidad, ni analítica, ni SDK de terceros, ni IA.
- Accesibilidad: los botones que solo tienen icono llevan nombre para lectores de pantalla, las casillas se anuncian como casillas y los textos respetan el tamaño de letra del sistema.

## Qué falta antes de publicar

- Poner en la ficha de Google Play la URL de la página `/borrar-cuenta` de la API cuando este desplegada en la UE.
- Rellenar el formulario de seguridad de datos de Google Play Console y la etiqueta de privacidad de App Store.

## Cómo lo cumple la API REST en AWS

La API está en `backend/` y se monta con AWS SAM.

- Región: en el AWS Academy Learner Lab del curso solo se puede usar us-east-1. Para publicar de verdad se despliega igual en la UE, España (eu-south-2) o Irlanda (eu-west-1), cambiando solo la región. El DPA de AWS para el RGPD va incluido en sus condiciones: AWS es el encargado del tratamiento y nosotros el responsable.
- Todo por HTTPS con API Gateway.
- DynamoDB con cifrado en reposo activado.
- Contraseñas en Amazon Cognito, nunca en nuestra tabla. Mínimo 10 caracteres y un número. No se pide email (minimización de datos).
- Token JWT de Cognito que caduca en 1 hora. Cada ruta saca el usuario del token, nunca de lo que manda la app, así que nadie puede leer datos de otro.
- `DELETE /yo` borra la cuenta de Cognito y todos los datos. No hay copias de seguridad de la tabla, así que no quedan datos guardados después.
- `GET /yo/datos` devuelve todos los datos en JSON. La app lo usa para cargarlos y sirve para atender por correo las peticiones de portabilidad.
- Página web pública `/borrar-cuenta` para borrar la cuenta sin tener la app instalada, como pide Google Play.
- Logs de CloudWatch que se borran solos a los 90 días y sin datos personales (solo el tipo de error).
- Las alarmas de CloudWatch llegan al responsable por Telegram y solo llevan el nombre de la alarma, su estado y la hora, sin datos de usuarios.
- Ninguna clave en el repositorio. En la app solo van la URL de la API y el id del cliente de Cognito, que son públicos, en un `.env` que no se sube.
- Registro de actividades de tratamiento (art. 30 RGPD) en [registro-tratamiento.md](registro-tratamiento.md): qué datos se tratan, para qué, dónde y cuánto tiempo.

## Fuentes

- AEPD, nota técnica sobre apps móviles: https://www.aepd.es/guias/nota-tecnica-apps-moviles.pdf
- AEPD, consentimiento de menores: https://www.aepd.es/infografias/infografia-consentimiento-menores.pdf
- Google Play, borrado de cuentas: https://support.google.com/googleplay/android-developer/answer/13327111
- AWS, DPA y RGPD: https://docs.aws.amazon.com/es_es/whitepapers/latest/navigating-gdpr-compliance/aws-data-processing-addendum-dpa.html
- Ley 11/2023 (BOE): https://boe.es/boe/dias/2023/05/09/pdfs/BOE-A-2023-11022.pdf
