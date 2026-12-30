# Backend only (apps/api). Build from the repo root, where the lock file is.
FROM node:22-slim AS build
RUN apt-get update && apt-get install -y openssl ca-certificates
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
# Not installed: npm ci needs every workspace manifest to match the lock file
COPY apps/mobile/package.json apps/mobile/
RUN npm ci -w apps/api
COPY apps/api apps/api
WORKDIR /app/apps/api
# Placeholder URL: generate never connects to the database
RUN DIRECT_URL="postgresql://x:x@localhost/x" npx prisma generate --config prisma7.config.ts
RUN npm run build
WORKDIR /app
RUN npm prune --omit=dev -w apps/api

FROM node:22-slim
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/apps/api
COPY --from=build /app /app
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main.js"]
