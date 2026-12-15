# Redesplegar el backend desde cero

Guía para volver a montar todo en un AWS Academy Learner Lab nuevo (por ejemplo si el lab se reinicia o se borra). Se tarda unos 15 minutos. Los datos de la tabla anterior no se recuperan: el lab nuevo empieza vacío.

## 1. Abrir el lab y CloudShell

1. Entra en el curso, pulsa Start Lab y espera a que el punto se ponga en verde.
2. Pulsa AWS para abrir la consola y comprueba que la región es us-east-1 (N. Virginia).
3. Abre CloudShell (el icono de terminal de la barra de arriba) y descarga el repo:

```
git clone https://github.com/RaulGalera/huerto-urbano.git
cd huerto-urbano/backend
```

## 2. Preparar el bot de Telegram

Si el bot ya existe se puede reutilizar el mismo token y el mismo chat. Si no:

1. En Telegram habla con `@BotFather`, manda `/newbot` y ponle un nombre. Te da un token.
2. Abre el bot, pulsa Iniciar y mándale cualquier mensaje.
3. En CloudShell, cambiando `<token>` por el tuyo:

```
curl -s https://api.telegram.org/bot<token>/getUpdates
```

4. Copia el número que aparece en `"chat":{"id":...}`.

El token y el id nunca van al repo. Con `bash desplegar.sh` se piden la primera vez y se guardan en `~/.huerto-telegram-token` y `~/.huerto-telegram-chat` de CloudShell.

## 3. Desplegar el stack

En el lab no se pueden crear roles, así que las Lambda usan LabRole. Cambia `<token>` y `<chat>` por los valores del paso anterior:

```
ROL=$(aws iam get-role --role-name LabRole --query Role.Arn --output text)
sam build
sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM --parameter-overrides RolLambda=$ROL TelegramToken=<token> TelegramChat=<chat> --no-confirm-changeset
```

Al terminar salen estas salidas. Apúntalas, no son secretos:

- `UrlApi`: dirección de la API.
- `UrlBorrarCuenta`: página para borrar la cuenta (la que se pone en Google Play).
- `UserPoolId` y `ClienteId`: datos de Cognito.
- `TemaAvisos`: ARN del tema de avisos.
- `Panel`: enlace al panel de CloudWatch.

Si se pierden, se vuelven a ver con:

```
aws cloudformation describe-stacks --stack-name huerto-api --query "Stacks[0].Outputs" --output table
```

La tabla de DynamoDB se crea cifrada y con recuperación a un momento anterior (point-in-time recovery), que permite volver a cualquier segundo de los últimos 35 días si se borra algo por error.

Atajo: `bash desplegar.sh` hace todo lo de este paso. Pide el token y el chat de Telegram y, si quieres, los datos de Google para entrar con Google (ver [entrar-con-google.md](entrar-con-google.md)); Enter los deja sin usar.

## 4. Probar el bot de Telegram

```
aws sns publish --topic-arn <TemaAvisos> --message "Prueba de avisos"
```

Tiene que llegar el mensaje al chat. Si no llega, revisa el token y el id y vuelve a desplegar.

## 5. Crear el usuario admin

1. Con la app ya apuntando a la API nueva (paso 7), registra el usuario `admin` desde la pantalla de registro.
2. En CloudShell mételo en el grupo admin:

```
aws cognito-idp admin-add-user-to-group --user-pool-id <UserPoolId> --username admin --group-name admin
```

3. Cierra sesión en la app y vuelve a entrar para que el token nuevo lleve el grupo. Debe aparecer la pantalla de administración.

También se puede crear el usuario sin la app:

```
aws cognito-idp admin-create-user --user-pool-id <UserPoolId> --username admin --message-action SUPPRESS
aws cognito-idp admin-set-user-password --user-pool-id <UserPoolId> --username admin --password <contraseña> --permanent
```

La contraseña tiene que tener al menos 10 caracteres y un número.

## 6. Revisar el panel de CloudWatch

Abre el enlace de la salida `Panel` (o CloudWatch > Paneles > `huerto-api-panel`). Muestra las peticiones, los errores 4XX y 5XX, los tiempos de respuesta, la Lambda, DynamoDB y los últimos errores de los logs. Las alarmas salen en el mismo panel y avisan por Telegram.

## 7. Poner la URL nueva en la app

Cada lab nuevo crea una API y un Cognito distintos, así que hay que cambiar tres valores.

En el PC, en el archivo `.env` de la raíz del proyecto (si no existe, se copia de `.env.example`):

```
EXPO_PUBLIC_API_URL=<UrlApi>
EXPO_PUBLIC_COGNITO_REGION=us-east-1
EXPO_PUBLIC_COGNITO_CLIENTE=<ClienteId>
EXPO_PUBLIC_COGNITO_DOMINIO=<DominioCognito, solo si se activó Google>
```

Después reinicia Expo borrando la caché para que coja los valores nuevos:

```
npx expo start -c
```

Para el APK y el .exe que se generan en GitHub, cambia las mismas tres variables en el repo, en Settings > Secrets and variables > Actions > Variables, y vuelve a lanzar el workflow de release. Las versiones ya instaladas siguen apuntando a la API vieja hasta que se actualicen.

Si la página de borrar la cuenta está puesta en Google Play, cambia también allí la dirección por la nueva `UrlBorrarCuenta`.

## 8. Comprobar que todo va

- Registro e inicio de sesión desde la app.
- Crear una parcela y ver que aparece en otro dispositivo con la misma cuenta.
- Entrar como admin y abrir la pantalla de administración.
- Abrir `UrlBorrarCuenta` en el navegador.

## Actualizar después de un cambio

```
cd huerto-urbano && git pull && cd backend
sam build
```

Y el mismo `sam deploy` del paso 3, con el token y el chat. O directamente `bash desplegar.sh`.

## Borrar todo

Para no gastar saldo cuando ya no haga falta:

```
sam delete --stack-name huerto-api
```
