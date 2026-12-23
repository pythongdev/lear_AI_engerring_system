# MẪU ĐỀ XUẤT (pha 5, T-109 chưa mở). Context build: gốc repo.
# Cần trước: package-lock.json đã sửa (T-529) và output: "standalone" ở fe/next.config.ts.
FROM node:24-slim AS build
WORKDIR /src
COPY fe/package.json fe/package-lock.json fe/.npmrc ./
RUN npm ci
COPY fe/ ./
ARG BANHCUON_SITE_URL
ENV BANHCUON_SITE_URL=$BANHCUON_SITE_URL
RUN npm run build
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /src/.next/standalone ./
COPY --from=build --chown=node:node /src/.next/static ./.next/static
COPY --from=build --chown=node:node /src/public ./public
USER node
CMD ["node", "server.js"]
