FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_APP_ENV=container
ARG VITE_COMMIT_SHA=local
ENV VITE_APP_ENV=$VITE_APP_ENV VITE_COMMIT_SHA=$VITE_COMMIT_SHA
RUN npm run build && npm prune --omit=dev

FROM node:26-alpine AS runtime
# Security fixes often reach Alpine before the Node.js image is rebuilt.
RUN apk upgrade --no-cache
# The app only needs Node.js itself; package managers would add attack surface.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
ENV NODE_ENV=production PORT=8085
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/server ./server
COPY --from=build /app/dist ./dist
USER node
EXPOSE 8085
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s \
  CMD ["node", "-e", "fetch('http://localhost:8085/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server/index.js"]
