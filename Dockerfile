# ==========================================
# STAGE 1: Install production dependencies
# ==========================================

FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


# ==========================================
# STAGE 2: Production image
# ==========================================

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules

COPY package*.json ./

COPY src ./src

COPY public ./public

# Create log directory and give node user permission
RUN mkdir -p /app/logs && chown -R node:node /app/logs

# Run as non-root user
USER node

EXPOSE 3000

CMD ["npm", "start"]