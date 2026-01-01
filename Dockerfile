# Use Node.js 18 Alpine for smaller image size
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies for native modules
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml* ./

# Install pnpm
RUN npm install -g pnpm

# Install dependencies
RUN pnpm install --frozen-lockfile --prod=false

# Copy source code
COPY . .

# Build TypeScript
RUN pnpm build

# Remove dev dependencies
RUN pnpm install --frozen-lockfile --prod

# Expose port
EXPOSE 3001

# Set environment to production
ENV NODE_ENV=production

# Start the service
CMD ["node", "dist/index.js"]
