# Whimsi: no npm dependencies, so the image is just Node plus the app files.
FROM node:22-slim

ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/data/whimsi.db

WORKDIR /app
COPY package.json server.js questions.js moderation.js ./
COPY public ./public

# the SQLite database lives in /data: mount a volume there or tests vanish when the container is replaced
RUN mkdir -p /data && chown -R node:node /data /app
USER node
VOLUME /data
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
