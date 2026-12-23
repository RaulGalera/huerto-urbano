#!/usr/bin/env bash
set -euo pipefail

anterior=$(realpath "$1")
nueva=$(realpath "$2")
salida=$(mkdir -p "$3" && realpath "$3")
flujos=$(realpath "$(dirname "$0")/android")
paquete=com.huertourbano.app
sin_tapar=1.15.0

version_de() { basename "$1" | sed -E 's/.*-v([0-9.]+)\.apk/\1/'; }
instalada() { adb shell dumpsys package "$paquete" | sed -nE 's/.*versionName=([0-9.]+).*/\1/p' | head -1; }

tapa_teclado() {
  if [ "$(printf '%s\n' "$sin_tapar" "$(version_de "$1")" | sort -V | head -1)" = "$sin_tapar" ]; then
    echo no
  else
    echo si
  fi
}

flujo() {
  (cd "$salida" && maestro test --test-output-dir "$salida/registro" -e FOTO="$2" -e TAPADO="${3:-no}" "$flujos/$1.yaml")
}

comprobar_version() {
  if [ "$(instalada)" != "$1" ]; then
    echo "::error::Se esperaba la $1 instalada y esta la $(instalada)"
    exit 1
  fi
}

arranque() {
  for _ in 1 2 3; do
    adb shell am force-stop "$paquete"
    adb shell am start -W -n "$paquete/.MainActivity" | sed -nE 's/^TotalTime: ([0-9]+).*/\1/p'
  done | sort -n | sed -n 2p
}

al_salir() {
  if [ $? -ne 0 ]; then
    echo "Lo que habia en pantalla al fallar:"
    maestro hierarchy 2> /dev/null | grep -E '"(text|accessibilityText|hintText)" *: *"[^"]' | sort -u || true
  fi
  adb logcat -d > "$salida/logcat.txt" || true
  adb logcat -b crash -d > "$salida/cierres.txt" || true
  adb exec-out screencap -p > "$salida/ultima.png" || true
}
trap al_salir EXIT

adb logcat -c || true
adb install "$anterior"
flujo crear "actualizar" "$(tapa_teclado "$anterior")"
flujo comprobar "actualizar-antes"

adb install -r "$nueva"
comprobar_version "$(version_de "$nueva")"
flujo comprobar "actualizar-despues"

adb uninstall "$paquete"
adb install "$nueva"
flujo crear "nueva" "$(tapa_teclado "$nueva")"
flujo comprobar "nueva-vuelve"
tiempo=$(arranque)

adb logcat -b crash -d > "$salida/cierres.txt"
if grep -q "$paquete" "$salida/cierres.txt"; then
  echo "::error::La app se ha cerrado sola durante la prueba"
  cat "$salida/cierres.txt"
  exit 1
fi

node -e '
const { anotar } = require(process.argv[1]);
const [, , titulo, vieja, apk, tiempo] = process.argv;
anotar(titulo, [
  ["Actualizar desde la " + vieja, "Conserva los datos"],
  ["APK", require("fs").statSync(apk).size],
  ["Arranque en frio", tiempo + " ms"],
]);
' "$(realpath "$(dirname "$0")/resumen.js")" "Android $(adb shell getprop ro.build.version.release | tr -d '\r'), $(version_de "$nueva")" "$(version_de "$anterior")" "$nueva" "$tiempo"
