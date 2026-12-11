#!/bin/sh
# Certificado AUTOFIRMADO solo para desarrollo. Crea deploy/certs/tls.crt y tls.key (ignorados por git).
# Uso: sh deploy/generar-cert-dev.sh [host]
set -eu
host="${1:-localhost}"
dir="$(dirname "$0")/certs"
mkdir -p "$dir"
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -subj "/CN=$host" \
  -addext "subjectAltName=DNS:$host,DNS:localhost,IP:127.0.0.1" \
  -keyout "$dir/tls.key" -out "$dir/tls.crt"
echo "Listo: $dir/tls.crt y $dir/tls.key"
