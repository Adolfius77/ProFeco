#!/bin/bash
set -e
export MSYS_NO_PATHCONV=1
cd "$(dirname "$0")"
IP="${1:?Falta la IP de la laptop, ejemplo ./generar-certs.sh 192.168.1.50}"
if command -v mkcert >/dev/null 2>&1; then
  mkcert -cert-file cert.pem -key-file key.pem localhost 127.0.0.1 "$IP"
else
  echo "mkcert no esta instalado, se genera un certificado autofirmado con openssl"
  openssl req -x509 -newkey rsa:2048 -nodes -days 30 \
    -keyout key.pem -out cert.pem -subj "/CN=profeco-demo" \
    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:$IP"
fi
chmod 644 cert.pem key.pem
echo "Listo cert.pem y key.pem en infra/certs"
