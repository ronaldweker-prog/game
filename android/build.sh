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
# Embed the same current WebGL client. Its file-origin menu connects to
# a trusted LAN server by navigation, not universal file access or CORS.
cp index.html "$WORK/assets/index.html"
javac -encoding UTF-8 --release 8 -cp "$PLATFORM" -d "$WORK/classes" android/src/MainActivity.java
"$BT/d8" --lib "$PLATFORM" --min-api 26 --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')
"$BT/aapt2" link --manifest android/AndroidManifest.xml -I "$PLATFORM" -A "$WORK/assets" -o "$WORK/base.apk"
(cd "$WORK/dex"; zip -q "$WORK/base.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$WORK/base.apk" "$OUT/renascer-unsigned.apk"
"$BT/zipalign" -c 4 "$OUT/renascer-unsigned.apk"
if [[ -n "${RENASCER_KEYSTORE:-}" ]]; then
    "$BT/apksigner" sign --ks "$RENASCER_KEYSTORE" --ks-pass env:RENASCER_KEYSTORE_PASS --key-pass env:RENASCER_KEY_PASS --out "$WORK/signed.apk" "$OUT/renascer-unsigned.apk"
    CERT_INFO="$("$BT/apksigner" verify --verbose --print-certs "$WORK/signed.apk")"
    echo "$CERT_INFO"
    grep -qi 'certificate SHA-256 digest: 64c6e5f8cc3cb0c069d54f775155ca98869128d91b96df271a43774b730bf8c4' <<< "$CERT_INFO" || { echo "Certificado incompatível com a avaliação original; APK assinado não disponibilizado." >&2; exit 1; }
    mv "$WORK/signed.apk" "$OUT/RENASCER-Android.apk"
fi
"$BT/aapt2" dump badging "$OUT/renascer-unsigned.apk"
