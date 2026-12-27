FROM caddy:2-alpine
WORKDIR /srv
COPY index.html why.html why-storyboard.html story.html storyboard.html parts.json semblance.html architecture.html costs.html script-feedback.html storyboard-feedback.html video-feedback.html self-learning.html stages.html ./
EXPOSE 8080
CMD ["sh", "-c", "printf '{\"openrouter\":\"%s\",\"deepinfra\":\"%s\"}' \"$OPENROUTER_API_KEY\" \"$DEEPINFRA_API_KEY\" > /srv/tts-defaults.json && caddy file-server --listen :8080 --root /srv"]
