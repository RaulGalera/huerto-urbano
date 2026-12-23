#!/usr/bin/env bash
# Despliega la API en el Learner Lab desde CloudShell (us-east-1).
# Uso, desde backend/:  bash desplegar.sh
# Al final compila la app web y la publica en S3 + CloudFront (WEB=no para saltarlo, CLOUDFRONT=no para usar solo S3, tambien con https).
# El token y el chat del bot, la clave de IoT y los datos de Google se guardan en ficheros ~/.huerto-* de CloudShell, fuera del repo.
set -euo pipefail
cd "$(dirname "$0")"

FICHERO_TOKEN="$HOME/.huerto-telegram-token"
FICHERO_CHAT="$HOME/.huerto-telegram-chat"
FICHERO_IOT="$HOME/.huerto-iot-clave"
FICHERO_GOOGLE_ID="$HOME/.huerto-google-id"
FICHERO_GOOGLE_SECRETO="$HOME/.huerto-google-secreto"

umask 077
if [ ! -s "$FICHERO_TOKEN" ]; then
  read -rsp "Token del bot de Telegram (Enter para no mandar avisos): " TOKEN
  echo
  if [ -n "$TOKEN" ]; then
    printf '%s' "$TOKEN" > "$FICHERO_TOKEN"
  fi
fi
TOKEN="$(cat "$FICHERO_TOKEN" 2>/dev/null || true)"
if [ -n "$TOKEN" ] && [ ! -s "$FICHERO_CHAT" ]; then
  if [ -n "${TELEGRAM_CHAT:-}" ]; then
    printf '%s' "$TELEGRAM_CHAT" > "$FICHERO_CHAT"
  else
    read -rp "Id del chat de Telegram: " CHAT_LEIDO
    printf '%s' "$CHAT_LEIDO" > "$FICHERO_CHAT"
  fi
fi
CHAT="$(cat "$FICHERO_CHAT" 2>/dev/null || true)"

if [ "${GOOGLE:-}" = "si" ] || [ ! -e "$FICHERO_GOOGLE_ID" ]; then
  read -rp "Id de cliente de Google para entrar con Google (Enter para no usarlo): " GOOGLE_ID
  printf '%s' "$GOOGLE_ID" > "$FICHERO_GOOGLE_ID"
  if [ -n "$GOOGLE_ID" ]; then
    read -rsp "Secreto de cliente de Google: " GOOGLE_SECRETO
    echo
    printf '%s' "$GOOGLE_SECRETO" > "$FICHERO_GOOGLE_SECRETO"
  fi
fi
GOOGLE_ID="$(cat "$FICHERO_GOOGLE_ID" 2>/dev/null || true)"
GOOGLE_SECRETO="$(cat "$FICHERO_GOOGLE_SECRETO" 2>/dev/null || true)"

if [ ! -s "$FICHERO_IOT" ]; then
  openssl rand -hex 32 | tr -d '\n' > "$FICHERO_IOT"
fi
CLAVE_IOT="$(cat "$FICHERO_IOT")"

git pull --ff-only || true
ROL=$(aws iam get-role --role-name LabRole --query Role.Arn --output text)
PARAMETROS=("RolLambda=$ROL" "ClaveIot=$CLAVE_IOT")
if [ -n "$TOKEN" ] && [ -n "$CHAT" ]; then
  PARAMETROS+=("TelegramToken=$TOKEN" "TelegramChat=$CHAT")
fi
if [ -n "$GOOGLE_ID" ] && [ -n "$GOOGLE_SECRETO" ]; then
  PARAMETROS+=("GoogleClienteId=$GOOGLE_ID" "GoogleSecreto=$GOOGLE_SECRETO")
fi
if [ "${CLOUDFRONT:-si}" = "no" ]; then
  PARAMETROS+=("WebConCloudFront=no")
fi
sam build
sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM \
  --parameter-overrides "${PARAMETROS[@]}" \
  --no-confirm-changeset --no-fail-on-empty-changeset

salida() {
  aws cloudformation describe-stacks --stack-name huerto-api \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

DOMINIO=""
if [ -n "$GOOGLE_ID" ]; then
  DOMINIO="$(salida DominioCognito)"
  echo
  echo "Dominio para EXPO_PUBLIC_COGNITO_DOMINIO: $DOMINIO"
fi

if [ "${WEB:-si}" = "no" ]; then
  exit 0
fi
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)' 2>/dev/null; then
  echo "Hace falta Node 20 o superior para publicar la web. La API ya esta desplegada."
  exit 0
fi

echo
echo "Publicando la app web..."
CARPETA_WEB="$(mktemp -d /tmp/huerto-web.XXXXXX)"
trap 'rm -rf "$CARPETA_WEB"' EXIT
git -C .. archive HEAD | tar -x -C "$CARPETA_WEB"
(
  cd "$CARPETA_WEB"
  npm ci --no-audit --no-fund --loglevel=error
  EXPO_PUBLIC_API_URL="$(salida UrlApi)" \
  EXPO_PUBLIC_COGNITO_REGION="${AWS_REGION:-us-east-1}" \
  EXPO_PUBLIC_COGNITO_CLIENTE="$(salida ClienteId)" \
  EXPO_PUBLIC_COGNITO_DOMINIO="$DOMINIO" \
    npx expo export --platform web
  EXPO_PUBLIC_API_URL="$(salida UrlApi)" \
  EXPO_PUBLIC_COGNITO_REGION="${AWS_REGION:-us-east-1}" \
  EXPO_PUBLIC_COGNITO_DOMINIO="$DOMINIO" \
    node scripts/proteger-web.js dist
)
CUBETA="$(salida CubetaWeb)"
bash subir-web.sh "$CARPETA_WEB/dist" "$CUBETA"
DISTRIBUCION="$(salida DistribucionWeb)"
if [ -n "$DISTRIBUCION" ] && [ "$DISTRIBUCION" != "None" ]; then
  aws cloudfront create-invalidation --distribution-id "$DISTRIBUCION" --paths "/*" > /dev/null
fi
echo
echo "App web: $(salida UrlWeb)"
