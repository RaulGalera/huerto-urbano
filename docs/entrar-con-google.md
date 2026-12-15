# Entrar con Google

La app puede enseñar el botón "Continuar con Google" en la pantalla de entrada. Usa el inicio de sesión federado de Amazon Cognito: Google confirma quién es la persona y Cognito le da a la app los mismos tokens que con usuario y contraseña, así que la API no cambia.

Está apagado hasta que se crean las credenciales de Google. Sin ellas la app funciona igual que antes y el botón no sale.

## Cómo funciona

1. La app abre la página de Cognito (`https://<dominio>/oauth2/authorize`) con `identity_provider=Google` y PKCE (`src/google.js`, con expo-auth-session).
2. Cognito manda a la persona a Google, que pide permiso para compartir el nombre.
3. Google vuelve a Cognito y Cognito vuelve a la app (`huertourbano://auth` en el móvil) con un código.
4. La app cambia el código por los tokens en `/oauth2/token` y los guarda igual que en el inicio normal (en el almacén seguro del móvil).
5. La primera vez, la app pide marcar que tiene 14 años o más y aceptar la privacidad (pantalla Antes de empezar). Sin eso no entra.

Solo se pide el ámbito `profile`, no el email. La persona puede borrar su cuenta desde Mi cuenta sin contraseña: se borran sus datos de Huerto Urbano, no su cuenta de Google. En el programa de Windows el botón no sale, porque Electron abre los enlaces externos en el navegador y no podría volver a la app.

## Pasos para activarlo

1. En https://console.cloud.google.com crea un proyecto (o usa uno), entra en APIs y servicios > Pantalla de consentimiento de OAuth, elige Externo, pon el nombre Huerto Urbano y tu correo de contacto y guarda.
2. En Credenciales > Crear credenciales > ID de cliente de OAuth, elige Aplicación web.
   - Orígenes autorizados de JavaScript: `https://huerto-<cuenta>.auth.us-east-1.amazoncognito.com`
   - URI de redireccionamiento autorizados: `https://huerto-<cuenta>.auth.us-east-1.amazoncognito.com/oauth2/idpresponse`
   - `<cuenta>` es el número de la cuenta de AWS del lab: `aws sts get-caller-identity --query Account --output text` en CloudShell.
3. Copia el ID de cliente y el secreto. No se suben nunca al repo.
4. En CloudShell: `cd huerto-urbano/backend && GOOGLE=si bash desplegar.sh`. Pide el ID y el secreto, los guarda en `~/.huerto-google-id` y `~/.huerto-google-secreto` y al final escribe el dominio de Cognito.
5. Pon ese dominio en la variable `EXPO_PUBLIC_COGNITO_DOMINIO`: en el `.env` del PC y en el repo (Settings > Secrets and variables > Actions > Variables). El APK y el .exe de la siguiente release ya lo llevan.

Mientras la pantalla de consentimiento de Google esté en modo Prueba, solo pueden entrar las cuentas de Google que pongas como usuarios de prueba. Para el proyecto de clase es suficiente.

## Si algo falla

- `redirect_mismatch`: la dirección de vuelta de la app no está en `UrlsVuelta` de la plantilla. Por defecto son `huertourbano://auth` y `http://localhost:8081/auth` (Expo web). Para otra dirección se cambia el parámetro `UrlsVuelta` en el despliegue.
- `invalid_client` o error de Google: revisa el ID y el secreto y vuelve a desplegar con `GOOGLE=si bash desplegar.sh`.
- Si el Learner Lab no deja crear el dominio de Cognito, deja el ID de Google vacío al desplegar: todo lo de Google es opcional y la plantilla no lo crea.
