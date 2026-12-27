FROM caddy:2-alpine
RUN apk add --no-cache python3
WORKDIR /srv
COPY Caddyfile /etc/caddy/Caddyfile
COPY server/ ./server/
COPY index.html ./
COPY assets/ ./assets/
COPY palaces/ ./palaces/
RUN python3 server/render_prompts.py
COPY specs/ ./specs/
COPY templates/ ./templates/
COPY skills/ ./skills/
ARG GIT_SHA=main
ARG DEPLOYED_AT=2026-12-27T10:33:00Z
ARG APP_VERSION=2.0.0
RUN printf '{"version":"%s","commit":"%s","commitUrl":"https://github.com/rifaterdemsahin/3d-modelling-memory-palaces/commit/%s","deployedAt":"%s"}\n' "$APP_VERSION" "$GIT_SHA" "$GIT_SHA" "$DEPLOYED_AT" > /srv/assets/build-info.json
EXPOSE 8080
CMD ["sh", "-c", "python3 /srv/server/upload_proxy.py & exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile"]
