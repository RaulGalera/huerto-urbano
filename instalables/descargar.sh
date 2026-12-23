#!/usr/bin/env bash
set -euo pipefail

tipo=$1
nueva=${VERSION:-$(gh api "repos/$GH_REPO/releases/latest" --jq '.tag_name | ltrimstr("v")')}

for par in "anterior $ANTERIOR" "nueva $nueva"; do
  read -r carpeta version <<< "$par"
  gh release download "v$version" --pattern "*.$tipo" --pattern "*.$tipo.sha256" --dir "descargas/$carpeta"
  (cd "descargas/$carpeta" && sha256sum -c ./*.sha256)
done
echo "Se prueba la $nueva y se actualiza desde la $ANTERIOR"
