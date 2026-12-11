#!/bin/bash
# Genera el par de llaves RSA del JWT. La privada la usa Usuarios para firmar,
# la publica la usa el gateway para validar. Ninguna se sube al repo.
# En Windows corranlo desde Git Bash.
set -e
cd "$(dirname "$0")"
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out privateKey.pem
openssl rsa -in privateKey.pem -pubout -out publicKey.pem
echo "Listo privateKey.pem y publicKey.pem en infra/jwt"
