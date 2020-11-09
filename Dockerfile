FROM node as builder
WORKDIR /app
EXPOSE 80
COPY package*.json /app/
RUN npm ci
COPY ./ /app/

RUN npm run build

FROM nginx
RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist/ /usr/share/nginx/html/
COPY --from=builder /app/dist/assets/config.json /usr/share/nginx/html/
