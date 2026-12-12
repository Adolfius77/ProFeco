# ProFeCo · Plataforma de comparación de precios

Prueba de concepto para Sistemas Distribuidos (ITSON). Los consumidores comparan precios entre tiendas, los establecimientos publican ofertas que llegan en vivo y ProFeCo valida reportes de cobros indebidos que terminan en amonestaciones.

| Recorrido | Comunicación |
|---|---|
| 1 · Comparación de precios | REST síncrono, web → gateway → catalogo-precios |
| 2 · Oferta en tiempo real | AMQP + WebSocket, ofertas → RabbitMQ → notificaciones → gateway → navegador |
| 3 · Reporte y sanción | REST + AMQP, retroalimentacion → RabbitMQ → sanciones |

Además del caso se implementaron las funciones de consumidor y tienda que pide el enunciado, que son tiendas favoritas, lista de súper, productos más buscados, calificaciones con comentario, wishlist, carga de precios por la tienda y los reportes de la tienda (calificaciones, inconsistencias y wishlist). La app móvil nativa quedó fuera, la web es responsive.

**Stack** React + Vite + TypeScript · Java 21 + Quarkus · MySQL 8.4 · RabbitMQ 4 (AMQP) · WSS · Docker Compose

## Estructura

```
GitProfe/
├── docker-compose.yml        10 contenedores en la red profeco-net
├── docker-compose.dev.yml    publica MySQL y RabbitMQ en 127.0.0.1 para programar fuera de Docker
├── .env.example              contraseñas de ejemplo (copiar a .env)
├── Microservicios/           un proyecto Quarkus por servicio
│   ├── api-gateway/          HTTPS 8443, valida el JWT, permisos por rol, proxy WSS
│   ├── usuarios/             registro, login, emisión del JWT (RS256) y preferencias del consumidor
│   ├── catalogo-precios/     productos y precios por tienda, la tienda publica sus precios
│   ├── ofertas/              ofertas y evento OfertaCreada
│   ├── retroalimentacion/    reportes, calificaciones, wishlist y evento ReporteValidado
│   ├── sanciones/            conteo por tienda y amonestaciones
│   └── notificaciones/       consume OfertaCreada y la empuja por WebSocket
├── frontend/                 React servido por Nginx en 443 (ver frontend/ARQUITECTURA.md)
├── infra/
│   ├── mysql/init/           crea las 5 bases y un usuario por base
│   ├── rabbitmq/             exchanges, colas, bindings y un usuario por servicio
│   ├── jwt/                  generador de llaves del JWT (las llaves no se suben)
│   └── certs/                generador del certificado HTTPS (los .pem no se suben)
├── scripts/                  probar-todo.ps1 y la prueba de punta a punta
└── docs/
    ├── diagramas/            clases (PlantUML), componentes y despliegue (StarUML) y sus PNG
    └── pruebas/              checklist antes de grabar
```

## Levantar todo

Requisitos. Docker Desktop abierto. Python 3 solo para generar llaves.

```powershell
# 1. Variables de entorno
copy .env.example .env

# 2. Llaves del JWT (solo la primera vez)
cd infra\jwt
pip install cryptography
python generar_llaves.py
cd ..\..

# 3. Certificado HTTPS (solo la primera vez, desde Git Bash)
bash infra/certs/generar-certs.sh 192.168.1.50

# 4. Construir, levantar y probar los tres recorridos
powershell -ExecutionPolicy Bypass -File scripts\probar-todo.ps1
```

El script construye los 10 contenedores, espera al gateway y corre `scripts/prueba-e2e.mjs`, que recorre por HTTPS y WSS los tres flujos y las funciones de consumidor y tienda (47 revisiones). Al final debe decir **TODO FUNCIONA**. Los logs de cada contenedor quedan en `logs/`.

Después abran en el navegador, en este orden

1. `https://localhost:8443/api/productos` y acepten el certificado
2. `https://localhost`

Para apagar todo `docker compose down`. Para borrar también la base de datos `docker compose down -v`.

## Cuentas de demo

Todas usan la contraseña `demo123` (`DEMO_CONTRASENA` en el `.env`).

| Correo | Rol | Para qué |
|---|---|---|
| `consumidor@demo.mx` | CONSUMIDOR | Ofertas en vivo, reportar, opinar, favoritas y lista de súper |
| `tienda@demo.mx` | ESTABLECIMIENTO | Ofertas, precios y retroalimentación de Súper del Valle |
| `tienda2@demo.mx` | ESTABLECIMIENTO | Publicar ofertas como Abarrotes La Esquina |
| `profeco@demo.mx` | PROFECO | Validar reportes y ver sanciones |

También se puede crear una cuenta de consumidor nueva en `https://localhost/registro`. Las cuentas de tienda y de ProFeCo no se registran solas.

## Endpoints del gateway

| Método | Ruta | Acceso | Servicio |
|---|---|---|---|
| POST | `/api/auth/login` | Público | usuarios |
| POST | `/api/auth/registro` | Público, crea un CONSUMIDOR | usuarios |
| GET | `/api/productos?q=texto` | Público | catalogo-precios |
| GET | `/api/productos/{id}/precios` | Público | catalogo-precios |
| GET | `/api/establecimientos` | Público | catalogo-precios |
| GET | `/api/ofertas` | Con sesión | ofertas |
| POST | `/api/ofertas` | ESTABLECIMIENTO | ofertas |
| POST | `/api/reportes` | CONSUMIDOR | retroalimentacion |
| GET | `/api/reportes?estado=PENDIENTE` | PROFECO | retroalimentacion |
| PUT | `/api/reportes/{id}/validar` | PROFECO | retroalimentacion |
| PUT | `/api/reportes/{id}/rechazar` | PROFECO | retroalimentacion |
| GET | `/api/sanciones/establecimientos` | PROFECO | sanciones |
| PUT | `/api/productos/{id}/precio` | ESTABLECIMIENTO | catalogo-precios |
| GET | `/api/reportes/mi-establecimiento` | ESTABLECIMIENTO | retroalimentacion |
| POST | `/api/calificaciones` | CONSUMIDOR | retroalimentacion |
| GET | `/api/calificaciones?establecimientoId=1` | Con sesión | retroalimentacion |
| GET | `/api/calificaciones/mi-establecimiento` | ESTABLECIMIENTO | retroalimentacion |
| POST | `/api/wishlist` | CONSUMIDOR | retroalimentacion |
| GET | `/api/wishlist/mias` | CONSUMIDOR | retroalimentacion |
| GET | `/api/wishlist/mi-establecimiento` | ESTABLECIMIENTO | retroalimentacion |
| GET | `/api/preferencias` | CONSUMIDOR | usuarios |
| PUT, DELETE | `/api/preferencias/favoritos/{establecimientoId}` | CONSUMIDOR | usuarios |
| POST | `/api/preferencias/lista` | CONSUMIDOR | usuarios |
| PUT, DELETE | `/api/preferencias/lista/{id}` | CONSUMIDOR | usuarios |
| POST | `/api/preferencias/busquedas` | CONSUMIDOR | usuarios |
| WSS | `/ws/ofertas/{jwt}` | Con sesión | gateway → notificaciones |

Las reglas están en `Microservicios/api-gateway/src/main/resources/application.properties`. El gateway valida el JWT con la llave pública y manda la identidad a cada servicio en `X-Usuario`, `X-Rol`, `X-Usuario-Nombre` y `X-Establecimiento-Id`. El navegador no puede falsificar esos encabezados porque el gateway arma cada petición interna desde cero.

## Seguridad

- Solo `web` (443) y `api-gateway` (8443) publican puertos. MySQL, RabbitMQ y los servicios viven solo en `profeco-net`.
- Todo lo que sale de la laptop va cifrado con TLS. JDBC usa `sslMode=REQUIRED`.
- Cada servicio tiene su propia base y su propio usuario de MySQL, y un usuario de RabbitMQ con permisos solo sobre sus colas.
- Las llaves del JWT y los certificados no se suben al repo.

## Programar un servicio fuera de Docker

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d mysql rabbitmq
cd Microservicios\ofertas
mvn quarkus:dev
```

Si tienen un MySQL instalado en Windows, deténganlo antes, porque ocupa el puerto 3306. Cada servicio trae sus contraseñas de dev, no hace falta configurar nada.

Para el frontend con recarga en caliente, `cd frontend`, `npm install` y `npm run dev` (abre en `http://localhost:5173`).
