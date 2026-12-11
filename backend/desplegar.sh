#!/usr/bin/env bash
# Despliega la API en el Learner Lab desde CloudShell (us-east-1).
# Uso, desde backend/:  bash desplegar.sh
# El token del bot se guarda en ~/.huerto-telegram-token, fuera del repo.
set -euo pipefail
cd "$(dirname "$0")"

FICHERO_TOKEN="$HOME/.huerto-telegram-token"
CHAT="${TELEGRAM_CHAT:-1343727637}"

if [ ! -s "$FICHERO_TOKEN" ]; then
  read -rsp "Token del bot de Telegram (Enter para no mandar avisos): " TOKEN
  echo
  if [ -n "$TOKEN" ]; then
    umask 077
    printf '%s' "$TOKEN" > "$FICHERO_TOKEN"
  fi
fi
TOKEN="$(cat "$FICHERO_TOKEN" 2>/dev/null || true)"

git pull --ff-only || true
ROL=$(aws iam get-role --role-name LabRole --query Role.Arn --output text)
sam build
if [ -n "$TOKEN" ]; then
  sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM \
    --parameter-overrides RolLambda="$ROL" TelegramToken="$TOKEN" TelegramChat="$CHAT" \
    --no-confirm-changeset --no-fail-on-empty-changeset
else
  sam deploy --stack-name huerto-api --resolve-s3 --capabilities CAPABILITY_IAM \
    --parameter-overrides RolLambda="$ROL" \
    --no-confirm-changeset --no-fail-on-empty-changeset
fi
