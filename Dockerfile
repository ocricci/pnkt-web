# syntax=docker/dockerfile:1

# 1. Build the Vue app
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
# npm ci rejects the lockfile on Linux (it lacks some platform-only optional packages), so install from it instead...
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# 2. Serve it with nginx, which also forwards /api to pnkt-api
FROM nginx:1-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
# Where nginx finds the API; "api" is its service name in compose.yaml
ENV API_URL=http://api:8000
EXPOSE 80
