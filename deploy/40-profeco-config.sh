#!/bin/sh
# Genera /config.js al arrancar el contenedor con las direcciones públicas del API y del WebSocket.
#   PROFECO_API_BASE_URL  p. ej. https://profeco.local:8443
#   PROFECO_WS_URL        p. ej. wss://profeco.local:8443/ws/ofertas  (opcional: se deriva del API)
# Sin variables, el navegador usa el mismo host de la página en el puerto 8443 (como en el diagrama).
set -eu

destino=/usr/share/nginx/html/config.js
api="${PROFECO_API_BASE_URL:-}"
ws="${PROFECO_WS_URL:-}"

validar() {
  # Solo caracteres de URL comunes, para no inyectar JavaScript en config.js
  case "$1" in
    *[!A-Za-z0-9:/._~-]*) echo "40-profeco-config: valor no permitido en $2" >&2; exit 1 ;;
  esac
}

if [ -n "$api" ]; then validar "$api" PROFECO_API_BASE_URL; fi
if [ -n "$ws" ]; then validar "$ws" PROFECO_WS_URL; fi

{
  echo "// Generado al arrancar el contenedor. Sin secretos."
  if [ -n "$api" ]; then
    echo "window.__PROFECO_CONFIG__ = { apiBaseUrl: '$api'$( [ -n "$ws" ] && printf ", wsUrl: '%s'" "$ws" ) };"
  else
    echo "window.__PROFECO_CONFIG__ = { apiBaseUrl: window.location.protocol + '//' + window.location.hostname + ':8443'$( [ -n "$ws" ] && printf ", wsUrl: '%s'" "$ws" ) };"
  fi
} > "$destino"

echo "40-profeco-config: config.js generado (api=${api:-<host>:8443})"
