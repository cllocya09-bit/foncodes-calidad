# Reenvío a la API (se incluye en cada ruta de /api)
proxy_pass http://api:3100;
proxy_set_header Host $http_host;   # con el puerto, tal como lo escribió el navegador (la API lo compara con el encabezado Origin)
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_read_timeout 20s;
