# Contenedor "web" del diagrama de despliegue: Nginx sirve dist/ (build de React) en el puerto 443.
# Contexto de build: esta carpeta (web/).

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# Plantilla: la imagen oficial le aplica envsubst al arrancar (PROFECO_CSP_CONNECT)
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
# Regenera /config.js con las direcciones del API/WS al arrancar
COPY deploy/40-profeco-config.sh /docker-entrypoint.d/40-profeco-config.sh
RUN chmod +x /docker-entrypoint.d/40-profeco-config.sh
COPY --from=build /app/dist /usr/share/nginx/html

# Orígenes a los que el navegador puede conectarse (CSP connect-src). Por defecto, el gateway en :8443.
ENV PROFECO_CSP_CONNECT="https://*:8443 wss://*:8443"

EXPOSE 443 80
