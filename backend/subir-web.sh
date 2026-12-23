#!/usr/bin/env bash
# Sube la web ya compilada a S3 comprimida con gzip, porque S3 no comprime al servir.
# Uso:  bash subir-web.sh carpeta cubeta
set -euo pipefail
CARPETA="$1"
CUBETA="$2"
SIEMPRE="public, max-age=31536000, immutable"

find "$CARPETA" -type f \( -name '*.js' -o -name '*.ttf' \) | while IFS= read -r ARCHIVO; do
  gzip -9 -n -c "$ARCHIVO" > "$ARCHIVO.tmp"
  mv "$ARCHIVO.tmp" "$ARCHIVO"
done

subir_comprimidos() {
  aws s3 sync "$CARPETA" "s3://$CUBETA" --exclude "*" --include "*.js" \
    --content-encoding gzip --content-type "text/javascript; charset=utf-8" --cache-control "$SIEMPRE" "$@"
  aws s3 sync "$CARPETA" "s3://$CUBETA" --exclude "*" --include "*.ttf" \
    --content-encoding gzip --content-type "font/ttf" --cache-control "$SIEMPRE" "$@"
}

subir_comprimidos
aws s3 sync "$CARPETA" "s3://$CUBETA" --exclude "*.js" --exclude "*.ttf" --exclude "index.html" --exclude "auth" --delete
aws s3 cp "$CARPETA/index.html" "s3://$CUBETA/index.html" --cache-control "no-cache"
aws s3 cp "$CARPETA/index.html" "s3://$CUBETA/auth" --content-type "text/html; charset=utf-8" --cache-control "no-cache"
subir_comprimidos --delete
