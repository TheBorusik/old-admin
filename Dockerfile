FROM nginx
ENV BASE_URL '/'
COPY ./deploy_scripts/90-base_url.sh /docker-entrypoint.d/90-base_url.sh
RUN chmod +x /docker-entrypoint.d/90-base_url.sh
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./dist/ /www/
COPY ./dist/assets/config.json /www/
