#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
test -n "$SDK" || { echo "Android SDK necessário"; exit 1; }
BT="$(find "$SDK/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
PLATFORM="$SDK/platforms/android-34/android.jar"
test -f "$PLATFORM" && test -x "$BT/aapt2" && test -x "$BT/d8"
OUT="${OUTPUT_DIR:-$PWD/android/out}"
mkdir -p "$OUT"; OUT="$(realpath "$OUT")"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/classes" "$WORK/dex" "$WORK/assets"
# Solo: the offline Android package embeds the exact current game.
# Cooperative rooms require the separate LAN server/browser, not file origin.
python3 - "$WORK/assets/index.html" <<'PY'
from pathlib import Path
import sys
page=Path('index.html').read_text()
needle='<button id="coopSetup">Expedição cooperativa</button>'
assert page.count(needle)==1
page=page.replace(needle,'<button id="coopSetup" disabled title="Disponível no navegador com servidor de rede local">Cooperação · navegador</button>')
Path(sys.argv[1]).write_text(page)
PY
javac -encoding UTF-8 --release 8 -cp "$PLATFORM" -d "$WORK/classes" android/src/MainActivity.java
"$BT/d8" --lib "$PLATFORM" --min-api 26 --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')
"$BT/aapt2" link --manifest android/AndroidManifest.xml -I "$PLATFORM" -A "$WORK/assets" -o "$WORK/base.apk"
(cd "$WORK/dex"; zip -q "$WORK/base.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$WORK/base.apk" "$OUT/renascer-unsigned.apk"
"$BT/zipalign" -c 4 "$OUT/renascer-unsigned.apk"
if [[ -n "${RENASCER_KEYSTORE:-}" ]]; then
    "$BT/apksigner" sign --ks "$RENASCER_KEYSTORE" --ks-pass env:RENASCER_KEYSTORE_PASS --key-pass env:RENASCER_KEY_PASS --out "$OUT/RENASCER-Android.apk" "$OUT/renascer-unsigned.apk"
    "$BT/apksigner" verify --verbose --print-certs "$OUT/RENASCER-Android.apk"
fi
"$BT/aapt2" dump badging "$OUT/renascer-unsigned.apk"
