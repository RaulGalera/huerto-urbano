# API de Huerto Urbano

API REST de la app para guardar los datos en la nube. Va en AWS con API Gateway (HTTP API), una Lambda en Node.js 22, DynamoDB y Cognito para las cuentas. Todo se crea con la plantilla `template.yaml` de AWS SAM, así que se puede montar y borrar con un comando.

## Cómo está hecha

- `src/api.js`: recibe la petición, mira quién es el usuario y la manda a la función que toca según la ruta.
- `src/identidad.js`: quién hace la petición según el token de Cognito, su perfil y si es administrador.
- `src/elementos.js`: crear, cambiar y borrar temporadas, parcelas, siembras, riegos, cosechas, plagas y semillas, con lo que se borra en cascada.
- `src/huella.js`: resumen de un elemento, igual que el de la app, para no guardar encima de un cambio que no se ha visto.
- `src/usuarios.js`: el perfil propio, dar de baja una cuenta, y la lista de usuarios y las estadísticas del administrador.
- `src/rutas-huerto.js`, `src/rutas-fotos.js` y `src/rutas-iot.js`: rutas del huerto compartido, de las fotos y de los sensores.
- `src/respuesta.js`: respuestas HTTP con sus cabeceras de seguridad. `src/borrar-cuenta.js` hace la de la página para borrar la cuenta.
- `src/validar.js`: comprueba los datos que llegan (campos permitidos, fechas, números, ids).
- `src/almacen-dynamo.js`: lee y escribe en DynamoDB. `src/almacen-memoria.js` hace lo mismo en memoria para las pruebas.
- `src/handler.js`: punto de entrada de la Lambda.
- `src/alta.js`: confirma solo las cuentas nuevas, porque la app no pide email.
- `src/pagina-borrar.js`: página web para borrar la cuenta.
- `src/telegram.js`: manda las alarmas de CloudWatch a un bot de Telegram.
- `src/compartir.js`: huerto compartido, con sus códigos, miembros y límites.
- `src/litros.js`: calcula los litros de cada riego para las estadísticas del admin.
- `src/comprimir.js`: manda las respuestas grandes comprimidas con gzip.
- `src/iot.js`: sensores y válvulas de riego. `src/tuya.js` habla con Tuya Cloud (OpenAPI firmada con HMAC-SHA256) y `src/simulador.js` es el modo demostración sin hardware.
- `src/sensores.js`: Lambda programada que cada 10 minutos lee los sensores, cierra las válvulas que han terminado y riega sola las parcelas que lo tienen activado.
- `src/cifrado.js`: cifra con AES-256-GCM el Access Secret de Tuya antes de guardarlo.

En DynamoDB hay una sola tabla. Cada fila tiene `pk` (el usuario, `U#<id>`) y `sk` (qué es: `PERFIL`, `AJUSTES` o `parcelas#<id>`, `siembras#<id>`...). Así cada usuario solo puede leer sus filas, porque el id sale siempre del token y nunca de lo que manda la app. La configuración del admin va en `pk = CONFIG`.

## Rutas

Todas necesitan la cabecera `Authorization` con el token de Cognito, menos `GET /borrar-cuenta`, que es una página web pública para borrar la cuenta sin la app (la pide Google Play).

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | /yo | Mi perfil (se crea la primera vez) |
| PATCH | /yo | Cambiar nombre, idioma, tema, tamaño de texto, modo sencillo o completo, avisos, bienvenida, foto de perfil o aceptación legal |
| DELETE | /yo | Borrar mi cuenta y todos mis datos |
| GET | /yo/datos | Todos mis datos en JSON (para cargar la app) |
| GET, POST | /temporadas, /parcelas, /siembras, /riegos, /cosechas, /plagas, /semillas | Listar y crear |
| PUT, DELETE | /<lista>/<id> | Editar y borrar (al borrar se borra lo que cuelga, igual que en la app). Con `?huella=` en el PUT, solo guarda si nadie lo ha cambiado desde que se leyó; si no, responde 412 |
| GET, PUT, DELETE | /fotos/<id> | Leer, subir o borrar una foto (JPEG, PNG o WebP en base64, 350 KB como mucho). Van en la partición `F#<usuario>` de la tabla |
| PUT | /ajustes | Guardar los ajustes (ciudad, lluvias) |
| POST | /importar | Subir los datos que había en el móvil. Sustituye lo que haya en la nube |
| GET | /config | Precios, agua e impuestos |
| PUT | /config | Cambiar la configuración (solo admin) |
| GET | /estadisticas | Totales de toda la app (solo admin) |
| GET | /usuarios | Lista de usuarios (solo admin) |
| PATCH, DELETE | /usuarios/<id> | Cambiar el rol o borrar un usuario (solo admin) |
| GET | /iot | Estado de la conexión de sensores y últimas lecturas (nunca devuelve el secreto) |
| PUT | /iot | Conectar con Tuya Cloud (`region`, `accessId`, `accessSecret`) o activar el modo `demo` |
| DELETE | /iot | Desconectar los sensores y borrar las lecturas |
| POST | /iot/leer | Leer ahora todos los sensores |
| POST | /iot/regar/<parcela> | Abrir la válvula de la parcela los minutos indicados y apuntar el riego |
| POST | /iot/cerrar/<parcela> | Cerrar la válvula |
| GET | /compartir | Mi código de invitación, quién está en mi huerto y en qué huertos estoy yo |
| POST, DELETE | /compartir/invitacion | Crear un código nuevo (dura 7 días y anula el anterior) o quitarlo |
| POST | /compartir/unirse | Entrar en el huerto de otra persona con su código (`{ "codigo": "ABCD2345" }`) |
| DELETE | /compartir/miembros/<id> | Sacar a alguien de mi huerto. También anula el código para que no pueda volver a entrar con él |
| DELETE | /compartir/huertos/<id> | Salir del huerto de otra persona |

## Huerto compartido

Una persona puede invitar a otras a su huerto (por ejemplo un huerto comunitario) con un código de 8 letras que dura 7 días. Quien entra lo hace con `?huerto=<id del dueño>` en estas rutas: `GET /yo/datos`, las listas (`/riegos`, `/siembras`, `/cosechas`, `/plagas`, y `/parcelas` y `/temporadas` solo para leer) y `GET /fotos/<id>` de las fotos de las parcelas, las siembras y las cosechas. Quien entra no puede poner ni quitar fotos: si cambia una siembra o una cosecha se quedan las que tenía. Todo lo demás (perfil, ajustes, importar, sensores, compartir) se rechaza con 403 en un huerto ajeno, y sin ser miembro también. Las parcelas de un huerto ajeno llegan sin los datos de los sensores y las válvulas.

Los datos siguen en la partición del dueño (`U#<dueño>`), así que cuentan para su límite de registros. Los miembros se guardan en `U#<dueño>` con `MIEMBRO#<id>`, y cada miembro tiene `HUERTO#<dueño>` en su partición. El código vive en `INV#<código>`. Hay como mucho 20 personas por huerto, 10 huertos por persona y 10 códigos fallidos al día. Al borrar una cuenta se quita de todos los huertos y se anula su código.

## Sensores IoT (opcional)

La app funciona igual sin sensores. Si el usuario tiene sensores de humedad de suelo o válvulas de riego en Tuya Smart o Smart Life (por ejemplo un ESP32 integrado en Tuya), puede conectarlos:

1. En [platform.tuya.com](https://platform.tuya.com) se crea un proyecto Cloud, se vincula la cuenta de la app Smart Life o Tuya Smart y se copian el Access ID y el Access Secret.
2. En la app, en Parcelas > Sensores, se elige el centro de datos y se pegan las dos claves. El servidor prueba la conexión antes de guardarla.
3. En cada parcela se escribe el ID del sensor y de la válvula, la humedad mínima y si debe regar sola.

El Access Secret se guarda cifrado con AES-256-GCM en DynamoDB. La clave de cifrado es el parámetro `ClaveIot` de la plantilla: `desplegar.sh` la genera la primera vez y la guarda en `~/.huerto-iot-clave` de CloudShell, nunca en el repositorio. Si la plantilla se despliega sin clave, solo funciona el modo demostración.

Los códigos que entiende son los habituales de Tuya: `humidity`, `soil_humidity`, `va_humidity` para la humedad, `temp_current` o `va_temperature` para la temperatura y `switch_1` o `switch` para la válvula. Si la válvula tiene `countdown_1` se cierra sola a los minutos exactos; si no, la cierra la Lambda programada en su siguiente pasada.

El modo demostración simula los sensores en el servidor: la humedad baja con las horas y sube al regar, así se puede enseñar todo sin hardware.

## Pruebas

No hace falta AWS ni instalar nada, se usa el test runner de Node:

```
cd backend
npm test
```

Para revisar la plantilla de SAM: `pipx run cfn-lint template.yaml`.

## Desplegar en el AWS Academy Learner Lab

1. Arranca el lab (Start Lab) y abre la consola de AWS cuando el punto esté en verde.
2. Abre CloudShell (región us-east-1) y descarga el repo:

```
git clone https://github.com/RaulGalera/huerto-urbano.git
cd huerto-urbano/backend
```

3. Despliega. En el lab no se pueden crear roles, por eso se usa LabRole:

```
ROL=$(aws iam get-role --role-name LabRole --query Role.Arn --output text)
sam build
sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM --parameter-overrides RolLambda=$ROL --no-confirm-changeset
```

Al terminar salen `UrlApi`, `UrlBorrarCuenta`, `UserPoolId` y `ClienteId`. No son secretos. Copia `.env.example` a `.env` en la raíz del proyecto y pon `UrlApi` y `ClienteId`, y reinicia Expo.

Para actualizarla después de un cambio: `git pull`, `sam build` y el mismo `sam deploy`.

Atajo: `bash desplegar.sh` hace el `git pull`, el `sam build` y el `sam deploy` con LabRole y los avisos de Telegram. La primera vez pide el token y el id del chat del bot y los guarda en `~/.huerto-telegram-token` y `~/.huerto-telegram-chat` de CloudShell, fuera del repo (con `TELEGRAM_CHAT=<id> bash desplegar.sh` no lo pregunta). También pregunta los datos de Google para entrar con Google; con Enter se deja apagado. Para cambiarlos después: `GOOGLE=si bash desplegar.sh`.

Al terminar, `desplegar.sh` también publica la app web: la compila con los datos de la API y de Cognito del propio stack, la sube a una cubeta S3 con web estática y la sirve con CloudFront por https. La dirección sale al final como `App web:` y en la salida `UrlWeb` del stack. Para desplegar solo la API: `WEB=no bash desplegar.sh`. Si el laboratorio no deja usar CloudFront, como pasa en el Learner Lab: `CLOUDFRONT=no bash desplegar.sh`. La web queda en la dirección https de la cubeta, `https://<cubeta>.s3.<región>.amazonaws.com/index.html`, que hay que escribir entera porque S3 no tiene portada por https. La dirección http antigua sigue abierta solo para llevar a la nueva y no romper las etiquetas ya impresas.

4. Para hacer admin a un usuario después de registrarlo:

```
aws cognito-idp admin-add-user-to-group --user-pool-id <UserPoolId> --username <usuario> --group-name admin
```

5. Monitorización: el despliegue crea un panel de CloudWatch (`huerto-api-panel`, su enlace sale en `Panel`) con peticiones, errores 4XX y 5XX, tiempos, la Lambda, DynamoDB y los últimos errores de los logs. También crea alarmas si falla alguna Lambda, si la API devuelve 5XX, si rechaza muchas peticiones seguidas (4XX) o si la Lambda rechaza peticiones por límite. Los logs se guardan 90 días. Las alarmas pueden llegar al móvil por Telegram, mira el punto siguiente.

6. Avisos por Telegram (opcional):
   - En Telegram habla con `@BotFather`, manda `/newbot` y ponle un nombre. Te da un token.
   - Abre tu bot, púlsale Iniciar y mándale cualquier mensaje.
   - En CloudShell: `curl -s https://api.telegram.org/bot<token>/getUpdates` y copia el número de `"chat":{"id":...}`.
   - Añade `TelegramToken=<token> TelegramChat=<id>` en `--parameter-overrides` del `sam deploy`. Si no se ponen no se crea nada.
   - Prueba: `aws sns publish --topic-arn <TemaAvisos> --message "Prueba de avisos"` (el ARN sale en las salidas del deploy).

   El token y el id solo van en el comando, nunca en el repo.

7. Para borrarlo todo y no gastar saldo: `sam delete --stack-name huerto-api`.

Para montarlo todo de nuevo en un lab nuevo (stack, admin, Telegram, panel y URL de la app) mira [docs/redesplegar-desde-cero.md](../docs/redesplegar-desde-cero.md).

Las claves del lab caducan cada pocas horas y nunca se suben al repo. La app solo lleva la URL de la API y los ids de Cognito.

## Entrar con Google (opcional)

Con los parámetros `GoogleClienteId` y `GoogleSecreto` la plantilla crea un dominio de Cognito (`huerto-<cuenta>`), el proveedor Google y activa OAuth con código y PKCE en el cliente de la app. La salida `DominioCognito` va en `EXPO_PUBLIC_COGNITO_DOMINIO`. Los perfiles de quien entra con Google llevan `proveedor: google`, que solo pone la API (se saca del token, no se puede mandar). Pasos completos en [docs/entrar-con-google.md](../docs/entrar-con-google.md).

## Seguridad

- El usuario sale siempre del token de Cognito, nunca de lo que manda la app, así que nadie puede leer ni tocar datos de otro.
- Las rutas de admin miran que el token tenga el grupo `admin`. Nadie puede darse el rol cambiando su perfil.
- Todo lo que llega se valida: solo los campos permitidos, ids con letras, números, `-` y `_`, fechas reales, números con límite y textos con largo máximo. Los cuerpos de más de 1 MB se rechazan.
- El alta solo se confirma si el usuario y el nombre son válidos, aunque alguien llame a Cognito sin pasar por la app.
- Los datos demasiado anidados y los números que DynamoDB no puede guardar se rechazan con un 400, para que nadie pueda provocar errores internos y alarmas falsas.
- La tarea de los sensores atiende a 10 usuarios a la vez, con 30 segundos y 30 dispositivos por usuario. Así, unos sensores que no responden no dejan abierta la válvula de otra persona.
- Los errores internos devuelven solo "Error interno", sin detalles.
- Todas las respuestas llevan `nosniff` y `no-store`. La página de borrar la cuenta no se puede meter en un iframe de otra web.
- La API acepta como mucho 20 peticiones por segundo (40 de golpe) para no gastar saldo si alguien la ataca. Se cambia con los parámetros `LimitePorSegundo` y `LimiteRafaga`.
- Permisos: en el lab no se pueden crear roles, así que la Lambda usa LabRole. En una cuenta normal tendría un rol propio solo con permiso para su tabla de DynamoDB (leer, escribir, borrar y scan) y para `AdminDeleteUser`, `AdminAddUserToGroup` y `AdminRemoveUserFromGroup` en su grupo de usuarios de Cognito.
- Las pruebas de `test/seguridad.prueba.js` comprueban todo esto.

## RGPD

- Contraseñas en Cognito, nunca en la tabla.
- Tabla cifrada y todo por HTTPS.
- Copia continua de la tabla (point-in-time recovery): se puede volver a cualquier momento de los últimos 35 días.
- Borrar la cuenta borra los datos y la cuenta de Cognito.
- `GET /yo/datos` devuelve todos los datos de la cuenta (se usa para cargar la app).
- Logs sin datos personales y que se borran a los 90 días.
- En el lab la región es us-east-1. En producción iría en la UE (eu-west-1 o eu-south-2), solo cambia la región al desplegar.
