FROM nginx
ENV BASE_URL '/'

COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./dist/ /www/

RUN sed -i 's|<base href="/system">|<base href="/system/">|g' /www/index.html


