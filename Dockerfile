FROM nginx

COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./dist/ /www/
COPY ./dist/assets/config.json /www/
