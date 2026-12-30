# Stage 1: Build
FROM node:22-bookworm-slim AS build
# Prisma needs OpenSSL
RUN apt-get update && apt-get install -y openssl ca-certificates
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
RUN npm ci -w apps/api

# Copy only the backend, not the mobile app
COPY apps/api ./apps/api

WORKDIR /app/apps/api
RUN npx prisma generate --config prisma7.config.ts
RUN npm run build

# Remove development dependencies
WORKDIR /app
RUN npm prune --omit=dev -w apps/api

# Stage 2: Runtime
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/apps/api

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=build --chown=node:node /app/node_modules /app/node_modules
COPY --from=build --chown=node:node /app/apps/api/dist ./dist
COPY --from=build --chown=node:node /app/apps/api/package.json ./

# Needed only for running migrations
COPY --from=build --chown=node:node /app/apps/api/prisma ./prisma
COPY --from=build --chown=node:node /app/apps/api/prisma7.config.ts ./

USER node

EXPOSE 3000

CMD ["node", "dist/main.js"]
