# Full image names, Podman refuses short ones on most servers
FROM docker.io/library/node:22-alpine AS build

# /api is proxied to the backend by nginx.conf, only override to use a backend on another host
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM docker.io/library/nginx:mainline-alpine
RUN apk upgrade --no-cache
COPY --from=build /app/dist /usr/share/nginx/html

# nginx.conf is a template, the image fills in NGINX_LOCAL_RESOLVERS at startup
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1 NGINX_ENVSUBST_FILTER=NGINX_LOCAL_RESOLVERS
COPY nginx.conf /etc/nginx/templates/default.conf.template
