FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
ENV npm_config_loglevel=warn
RUN for i in 1 2 3; do npm ci && break || sleep 2; done
COPY . .
RUN npm run build
RUN ls -la src/styles/output.css src/bundle.js

FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY --from=builder /app/index.html ./
COPY --from=builder /app/src ./src
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
