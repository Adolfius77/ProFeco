"""Genera el par de llaves RSA del JWT sin openssl.

La privada la usa Usuarios para firmar y la publica la usa el gateway para validar.
Ninguna se sube al repo.

Uso, desde esta carpeta
    pip install cryptography
    python generar_llaves.py
"""
import sys
from pathlib import Path

try:
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
except ImportError:
    sys.exit("Falta la libreria cryptography. Instalala con  pip install cryptography")

carpeta = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent

llave = rsa.generate_private_key(public_exponent=65537, key_size=2048)

privada = llave.private_bytes(
    encoding=serialization.Encoding.PEM,
    format=serialization.PrivateFormat.PKCS8,
    encryption_algorithm=serialization.NoEncryption(),
)
publica = llave.public_key().public_bytes(
    encoding=serialization.Encoding.PEM,
    format=serialization.PublicFormat.SubjectPublicKeyInfo,
)

(carpeta / "privateKey.pem").write_bytes(privada)
(carpeta / "publicKey.pem").write_bytes(publica)

print("Listo", carpeta / "privateKey.pem")
print("Listo", carpeta / "publicKey.pem")
