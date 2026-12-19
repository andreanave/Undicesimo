#!/usr/bin/env bash
# Eseguire dalla radice con Inkscape. Le icone sono opache, senza angoli pretagliati.
set -eu
mkdir -p icons
render_icon(){
  local size="$1" inset="$2" file="$3"
  local content=$((1000-2*inset))
  {
    printf '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><rect width="1000" height="1000" fill="#0c1220"/>'
    sed "1s/width=\"444\" height=\"501\"/x=\"$inset\" y=\"$inset\" width=\"$content\" height=\"$content\"/" logo.svg
    printf '</svg>'
  } | inkscape --pipe --export-width="$size" --export-height="$size" --export-filename="$file"
}
render_icon 48 53 icons/favicon.png
render_icon 180 121 icons/apple-touch-icon.png
render_icon 192 105 icons/icon-192.png
render_icon 512 105 icons/icon-512.png
# Tutte le estremità del disegno devono rientrare nel cerchio sicuro del 40%.
render_icon 512 209 icons/maskable-512.png
