# Cumplimiento legal de Huerto Urbano

Este documento resume que leyes afectan a la app, que hace ya la app para cumplirlas y como lo cumple la API REST en AWS.

## Leyes y normas que se aplican

- RGPD (Reglamento UE 2016/679) y LOPDGDD (Ley Organica 3/2018): proteccion de datos personales.
- LSSI (Ley 34/2002): servicios de la sociedad de la informacion, aviso legal con los datos del responsable.
- Ley 11/2023 y Acta Europea de Accesibilidad (obligatoria desde el 28/06/2025 para muchos productos y servicios digitales). Las microempresas de servicios estan exentas, pero la app sigue las pautas WCAG 2.1 AA igualmente.
- Normas de Google Play y App Store: politica de privacidad, borrar la cuenta desde la app y desde una web, formulario de seguridad de datos.

## Que hace ya la app

- Registro con dos casillas obligatorias: tener 14 anos o mas (edad minima en Espana segun la LOPDGDD) y aceptar la politica de privacidad y las condiciones. Se guarda la version de los textos y la fecha en que se aceptaron.
- Pantalla "Privacidad y aviso legal" con politica de privacidad, aviso legal, condiciones de uso y accesibilidad, en espanol e ingles. Se abre desde el login y desde Mi cuenta (como mucho dos toques).
- Derechos del usuario dentro de la app: ver y corregir sus datos (nombre, contrasena, idioma), descargarlos (Exportar mis datos, portabilidad) y borrar la cuenta con todos sus datos (Borrar mi cuenta, pide la contrasena).
- Ubicacion: ya no se pide al abrir la app. Solo se pide si el usuario pulsa "Usar mi ubicacion (GPS)". A Open-Meteo solo le llegan coordenadas, nunca el nombre.
- Contrasenas guardadas con sal aleatoria y 2000 vueltas de SHA-256. Las cuentas antiguas se pasan al formato nuevo solas al iniciar sesion.
- No hay publicidad, ni analitica, ni SDK de terceros, ni IA.
- Accesibilidad: los botones que solo tienen icono llevan nombre para lectores de pantalla, las casillas se anuncian como casillas y los textos respetan el tamano de letra del sistema.

## Que falta antes de publicar

- Poner en la ficha de Google Play la URL de la pagina `/borrar-cuenta` de la API cuando este desplegada en la UE.
- Rellenar el formulario de seguridad de datos de Google Play Console y la etiqueta de privacidad de App Store.

## Como lo cumple la API REST en AWS

La API esta en `backend/` y se monta con AWS SAM.

- Region: en el AWS Academy Learner Lab del curso solo se puede usar us-east-1. Para publicar de verdad se despliega igual en la UE, Espana (eu-south-2) o Irlanda (eu-west-1), cambiando solo la region. El DPA de AWS para el RGPD va incluido en sus condiciones: AWS es el encargado del tratamiento y nosotros el responsable.
- Todo por HTTPS con API Gateway.
- DynamoDB con cifrado en reposo activado.
- Contrasenas en Amazon Cognito, nunca en nuestra tabla. Minimo 8 caracteres y un numero. No se pide email (minimizacion de datos).
- Token JWT de Cognito que caduca en 1 hora. Cada ruta saca el usuario del token, nunca de lo que manda la app, asi que nadie puede leer datos de otro.
- `DELETE /yo` borra la cuenta de Cognito y todos los datos. No hay copias de seguridad de la tabla, asi que no quedan datos guardados despues.
- `GET /yo/datos` devuelve todos los datos en JSON (portabilidad).
- Pagina web publica `/borrar-cuenta` para borrar la cuenta sin tener la app instalada, como pide Google Play.
- Logs de CloudWatch que se borran solos a los 90 dias y sin datos personales (solo el tipo de error).
- Ninguna clave en el repositorio. En la app solo van la URL de la API y el id del cliente de Cognito, que son publicos, en un `.env` que no se sube.
- Registro de actividades de tratamiento (art. 30 RGPD) en [registro-tratamiento.md](registro-tratamiento.md): que datos se tratan, para que, donde y cuanto tiempo.

## Fuentes

- AEPD, nota tecnica sobre apps moviles: https://www.aepd.es/guias/nota-tecnica-apps-moviles.pdf
- AEPD, consentimiento de menores: https://www.aepd.es/infografias/infografia-consentimiento-menores.pdf
- Google Play, borrado de cuentas: https://support.google.com/googleplay/android-developer/answer/13327111
- AWS, DPA y RGPD: https://docs.aws.amazon.com/es_es/whitepapers/latest/navigating-gdpr-compliance/aws-data-processing-addendum-dpa.html
- Ley 11/2023 (BOE): https://boe.es/boe/dias/2023/05/09/pdfs/BOE-A-2023-11022.pdf
