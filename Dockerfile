FROM nginx:alpine
COPY index.html styles.css tokens.css script.js manifest.webmanifest robots.txt sitemap.xml icon-192x192.png icon-512x512.png apple-touch-icon.png /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY embeds /usr/share/nginx/html/embeds
EXPOSE 80