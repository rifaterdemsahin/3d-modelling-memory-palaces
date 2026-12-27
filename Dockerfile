FROM caddy:2-alpine
RUN apk add --no-cache python3
WORKDIR /srv
COPY Caddyfile /etc/caddy/Caddyfile
COPY server/ ./server/
COPY index.html ./
COPY assets/ ./assets/
COPY palaces/ ./palaces/
COPY specs/ ./specs/
COPY templates/ ./templates/
COPY skills/ ./skills/
EXPOSE 8080
CMD ["sh", "-c", "python3 /srv/server/upload_proxy.py & exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile"]
