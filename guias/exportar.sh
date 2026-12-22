#!/bin/sh
# Exporta la guía a PDF con Chrome. Uso: sh guias/exportar.sh [destino.pdf]
cd "$(dirname "$0")" || exit 1
OUT="${1:-../site/assets/blog/guia-detectar-tonalidad.pdf}"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --virtual-time-budget=6000 --user-data-dir="$(mktemp -d)" --print-to-pdf="$OUT" "file://$(pwd | sed 's/ /%20/g')/detectar-tonalidad.html" 2>/dev/null &
P=$!; for i in $(seq 1 30); do sleep 1; kill -0 $P 2>/dev/null || break; done; kill $P 2>/dev/null; ls -la "$OUT"
