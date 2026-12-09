FROM node:22-bookworm-slim

WORKDIR /app

# OpenSSL and libc6-compat are required by Prisma engines on Alpine
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

# Install dependencies and clean npm cache in the same layer to minimize disk usage
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force

# Generate Prisma Client
COPY prisma ./prisma
RUN npx prisma generate

# Copy application source
COPY . .

# Build Next.js production app (provide fallback env for build-time static analysis)
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL="mongodb://mongodb:27017/landsure_ai?replicaSet=rs0"
RUN npm run build

EXPOSE 3000
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "scripts/docker-start.mjs"]
