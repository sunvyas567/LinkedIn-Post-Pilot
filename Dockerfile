FROM node:22-alpine AS build
WORKDIR /frontend
COPY package.json package-lock.json ./
COPY vendor/platform-ui/ ./vendor/platform-ui/
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
RUN apk add --no-cache jq
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /frontend/dist/ /usr/share/nginx/html/
COPY --chmod=755 docker-env.sh /docker-entrypoint.d/40-runtime-env.sh
