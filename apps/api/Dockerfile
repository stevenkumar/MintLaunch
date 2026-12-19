# MintLaunch API production image.
#
# IMPORTANT: `node:20-slim` (Debian/glibc) is REQUIRED here, NOT `node:20-alpine`.
# Prisma's query engine links against OpenSSL/glibc and crashes on alpine's
# musl libc. Do not "optimise" this to alpine. (docs/AGENTS.md §1)

FROM node:20-slim

WORKDIR /app

# Copy the whole workspace so npm can resolve `@mintlaunch/shared` and the
# lockfile stays in sync with every workspace package.json.
COPY . .

# Prisma needs the schema before `prisma generate` runs.
RUN npm ci
RUN npm run build -w @mintlaunch/shared
RUN npm run build -w @mintlaunch/api
RUN npx prisma generate --schema apps/api/prisma/schema.prisma

ENV NODE_ENV=production
ENV API_HOST=0.0.0.0
ENV API_PORT=4000

WORKDIR /app/apps/api
EXPOSE 4000

# DATABASE_URL is supplied at runtime, never baked into the image.
CMD ["node", "dist/src/server.js"]
