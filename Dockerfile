FROM caddy:2-alpine
WORKDIR /srv
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html ./
COPY assets/ ./assets/
COPY palaces/ ./palaces/
COPY specs/ ./specs/
COPY templates/ ./templates/
COPY skills/ ./skills/
EXPOSE 8080
