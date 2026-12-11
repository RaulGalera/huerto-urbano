#!/usr/bin/env bash
# Despliega la API en el Learner Lab desde CloudShell (us-east-1).
# Uso, desde backend/:  bash desplegar.sh
# El token del bot se guarda en ~/.huerto-telegram-token y la clave de IoT en ~/.huerto-iot-clave, fuera del repo.
set -euo pipefail
cd "$(dirname "$0")"

FICHERO_TOKEN="$HOME/.huerto-telegram-token"
FICHERO_IOT="$HOME/.huerto-iot-clave"
CHAT="${TELEGRAM_CHAT:-1343727637}"

umask 077
if [ ! -s "$FICHERO_TOKEN" ]; then
  read -rsp "Token del bot de Telegram (Enter para no mandar avisos): " TOKEN
  echo
  if [ -n "$TOKEN" ]; then
    printf '%s' "$TOKEN" > "$FICHERO_TOKEN"
  fi
fi
TOKEN="$(cat "$FICHERO_TOKEN" 2>/dev/null || true)"

if [ ! -s "$FICHERO_IOT" ]; then
  openssl rand -hex 32 | tr -d '\n' > "$FICHERO_IOT"
fi
CLAVE_IOT="$(cat "$FICHERO_IOT")"

git pull --ff-only || true
ROL=$(aws iam get-role --role-name LabRole --query Role.Arn --output text)
PARAMETROS=("RolLambda=$ROL" "ClaveIot=$CLAVE_IOT")
if [ -n "$TOKEN" ]; then
  PARAMETROS+=("TelegramToken=$TOKEN" "TelegramChat=$CHAT")
fi
sam build
sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM \
  --parameter-overrides "${PARAMETROS[@]}" \
  --no-confirm-changeset --no-fail-on-empty-changeset
