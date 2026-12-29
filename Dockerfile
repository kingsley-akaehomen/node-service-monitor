
# ==========================================
# STAGE 1: Install production dependencies
# ==========================================

FROM node:22-alpine AS dependencies

WORKDIR /app

# Copy dependency definition files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev


# ==========================================
# STAGE 2: Production image
# ==========================================

FROM node:22-alpine AS production

WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Copy installed dependencies from Stage 1
COPY --from=dependencies /app/node_modules ./node_modules

# Copy package information
COPY package*.json ./

# Copy backend application
COPY src ./src

# Copy frontend files
COPY public ./public

# Run application as non-root user
USER node

# Document application port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
