# Full image names, Podman refuses short ones on most servers
FROM docker.io/library/node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY . .

# Types are checked by tsc in dev and tests, skipping it here makes (re)starts much faster
ENV TS_NODE_TRANSPILE_ONLY=true
EXPOSE 5000
CMD ["npm", "start"]
