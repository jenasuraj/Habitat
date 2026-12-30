# ---------- Stage 1: Build ----------
# Installs everything and compiles the app. Only the results are copied to stage 2.

# Node 22 on a small Debian image; "build" is the name stage 2 copies from
FROM node:22-bookworm-slim AS build
# The slim image lacks OpenSSL (needed by Prisma) and certificates (needed for secure connections)
RUN apt-get update && apt-get install -y openssl ca-certificates
# Create /app and run the next commands from there
WORKDIR /app

# Copy only the package lists first, so Docker reuses the install below when just the code changes
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
# Install the exact locked versions, for the backend only (no Expo or React Native)
RUN npm ci -w apps/api

# Copy the backend code, not the mobile app
COPY apps/api ./apps/api

WORKDIR /app/apps/api
# Create the Prisma client code from schema.prisma (doesn't connect to the database)
RUN npx prisma generate --config prisma7.config.ts
# Compile TypeScript into JavaScript in dist/
RUN npm run build

# Back to the root, then remove packages needed only for development
WORKDIR /app
RUN npm prune --omit=dev -w apps/api

# ---------- Stage 2: Runtime ----------
# Starts from a clean image and holds only what the app needs to run.

FROM node:22-bookworm-slim
# Same system packages again, as this is a new image; the rm deletes apt's lists to save space
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/apps/api

# Default values; docker run can override them with -e or --env-file
ENV NODE_ENV=production
ENV PORT=3000

# Copy from stage 1, owned by the "node" user: packages, compiled code and package.json
COPY --from=build --chown=node:node /app/node_modules /app/node_modules
COPY --from=build --chown=node:node /app/apps/api/dist ./dist
COPY --from=build --chown=node:node /app/apps/api/package.json ./

# Needed only to run "prisma migrate deploy", not by the app itself
COPY --from=build --chown=node:node /app/apps/api/prisma ./prisma
COPY --from=build --chown=node:node /app/apps/api/prisma7.config.ts ./

# Run as a normal user instead of root, for safety
USER node

# Documents the port the app uses; -p in docker run is what opens it
EXPOSE 3000

# Runs when the container starts, not during the build
CMD ["node", "dist/main.js"]
