FROM node

WORKDIR /app
COPY package*.json /app/
RUN npm ci
COPY ./ /app/

RUN npm run build

FROM nginx
RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /app/dist/ /usr/share/nginx/html/
COPY ./.nginx/nginx.conf /etc/nginx/nginx.conf
