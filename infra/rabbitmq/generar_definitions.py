"""Genera infra/rabbitmq/definitions.json con las contrasenas del archivo .env.

Uso, desde la raiz del repo
    python infra/rabbitmq/generar_definitions.py

Si no existe .env usa .env.example. Vuelvan a correrlo cada vez que cambien
una contrasena de RabbitMQ en el .env y reinicien el contenedor de rabbitmq.
"""
import base64, hashlib, json, os, pathlib

raiz = pathlib.Path(__file__).resolve().parents[2]
env_path = raiz / ".env" if (raiz / ".env").exists() else raiz / ".env.example"
env = {}
for linea in env_path.read_text(encoding="utf-8").splitlines():
    linea = linea.strip()
    if linea and not linea.startswith("#") and "=" in linea:
        k, v = linea.split("=", 1)
        env[k.strip()] = v.strip()

def hash_rabbit(password):
    sal = os.urandom(4)
    return base64.b64encode(sal + hashlib.sha256(sal + password.encode()).digest()).decode()

def usuario(nombre, clave, tags=()):
    return {"name": nombre, "password_hash": hash_rabbit(env[clave]),
            "hashing_algorithm": "rabbit_password_hashing_sha256", "tags": list(tags), "limits": {}}

def permiso(usuario, configure="^$", write="^$", read="^$"):
    return {"user": usuario, "vhost": "/", "configure": configure, "write": write, "read": read}

definiciones = {
    "users": [
        usuario("admin", "RABBIT_ADMIN_PASS", ["administrator"]),
        usuario("ofertas", "OFERTAS_RABBIT_PASS"),
        usuario("notificaciones", "NOTIFICACIONES_RABBIT_PASS"),
        usuario("retroalimentacion", "RETROALIMENTACION_RABBIT_PASS"),
        usuario("sanciones", "SANCIONES_RABBIT_PASS"),
    ],
    "vhosts": [{"name": "/"}],
    "permissions": [
        permiso("admin", ".*", ".*", ".*"),
        permiso("ofertas", configure=r"^profeco\.ofertas$", write=r"^profeco\.ofertas$"),
        permiso("notificaciones", configure=r"^notificaciones\.oferta-creada$", write=r"^notificaciones\.oferta-creada$",
                read=r"^(notificaciones\.oferta-creada|profeco\.ofertas)$"),
        permiso("retroalimentacion", configure=r"^profeco\.reportes$", write=r"^profeco\.reportes$"),
        permiso("sanciones", configure=r"^sanciones\.reporte-validado$", write=r"^sanciones\.reporte-validado$",
                read=r"^(sanciones\.reporte-validado|profeco\.reportes)$"),
    ],
    "exchanges": [
        {"name": "profeco.ofertas", "vhost": "/", "type": "topic", "durable": True, "auto_delete": False, "internal": False, "arguments": {}},
        {"name": "profeco.reportes", "vhost": "/", "type": "topic", "durable": True, "auto_delete": False, "internal": False, "arguments": {}},
    ],
    "queues": [
        {"name": "notificaciones.oferta-creada", "vhost": "/", "durable": True, "auto_delete": False, "arguments": {}},
        {"name": "sanciones.reporte-validado", "vhost": "/", "durable": True, "auto_delete": False, "arguments": {}},
    ],
    "bindings": [
        {"source": "profeco.ofertas", "vhost": "/", "destination": "notificaciones.oferta-creada",
         "destination_type": "queue", "routing_key": "oferta.creada", "arguments": {}},
        {"source": "profeco.reportes", "vhost": "/", "destination": "sanciones.reporte-validado",
         "destination_type": "queue", "routing_key": "reporte.validado", "arguments": {}},
    ],
}
salida = raiz / "infra" / "rabbitmq" / "definitions.json"
salida.write_text(json.dumps(definiciones, indent=2) + "\n", encoding="utf-8")
print(f"Listo {salida} (contrasenas tomadas de {env_path.name})")
