FROM caddy:2-alpine
WORKDIR /srv
COPY index.html why.html parts.json ./
EXPOSE 8080
CMD ["caddy", "file-server", "--listen", ":8080", "--root", "/srv"]
