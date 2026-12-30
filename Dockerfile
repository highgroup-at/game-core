# game-core: HTTP API with SQLite, no dependencies.
FROM node:26-alpine

ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0 GAME_CORE_DATA=/data
WORKDIR /app

COPY package.json LICENSE ./
COPY src ./src
# a new volume takes over this owner
RUN mkdir /data && chown node:node /data

ARG VERSION=dev
ENV GAME_CORE_VERSION=${VERSION}
LABEL org.opencontainers.image.title="game-core" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.source="https://github.com/highgroup-at/game-core"

USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/healthz || exit 1
CMD ["node", "--max-old-space-size=128", "src/main.js"]
