FROM node:20-alpine

WORKDIR /app

# Install production dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy application source
COPY server.js ./
COPY src ./src

# Run as non-root user
USER node

ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "start"]
