FROM nginx:1.27-alpine
COPY index.html planos.js app.js estilo.css /usr/share/nginx/html/
COPY img /usr/share/nginx/html/img
COPY fonts /usr/share/nginx/html/fonts
EXPOSE 80
