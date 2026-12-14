# CapRover production update: layer only source changes on the last known-good image.
# The base already contains the exact server dependencies, libcap/setcap and the non-root port-80 setup.
# This avoids Captain restarts and external apt/npm failures during full native builds on the production host.
# Bootstrap from scratch with server/Dockerfile.bootstrap when img-captain-wishes:3 is unavailable.
FROM img-captain-wishes:3
ENV NODE_ENV=production
ENV PORT=80
WORKDIR /app
# The base ends with USER node; temporarily return to root only while replacing/chowning source files.
USER root
COPY worker ./worker
COPY server ./server
RUN mkdir -p /app/server/data && chown -R node:node /app
USER node
EXPOSE 80
CMD ["node", "server/index.js"]
