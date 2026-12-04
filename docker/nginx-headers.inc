# Cabeceras de seguridad de la página. nginx no hereda add_header al definir otro en un bloque, por eso este archivo se incluye en cada location.
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" always;
# HSTS solo tiene efecto cuando se sirve por HTTPS (en producción, detrás de un balanceador o certificado TLS)
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
