FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY index.html ./
COPY src ./src
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
