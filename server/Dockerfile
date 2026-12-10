# ==========================================
# Stage 1: Builder (The messy kitchen)
# ==========================================
FROM node:20-slim AS builder

# Install OpenSSL (required by Prisma)
RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

# Copy package files first to leverage Docker cache
COPY package*.json ./
COPY prisma ./prisma/

# Install ALL dependencies (including dev) and generate Prisma client
RUN npm ci
RUN npx prisma generate

# Copy the rest of the source code
COPY . .

# Compile TypeScript to JavaScript (creates the /dist folder)
RUN npm run build

# ==========================================
# Stage 2: Production (The clean box)
# ==========================================
FROM node:20-slim AS production

RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

# Install ONLY production dependencies. 
# This throws away vitest, typescript, eslint, etc.
RUN npm ci --omit=dev

# Copy the Prisma client generated in the builder stage
COPY --from=builder /app/node_modules/.prisma /app/node_modules/.prisma
# Copy the compiled JavaScript from the builder stage
COPY --from=builder /app/dist ./dist

# Run as a non-root user for security
RUN useradd -m appuser
USER appuser

EXPOSE 4000

# Run migrations, then start the server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
