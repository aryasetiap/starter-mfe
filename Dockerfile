# Stage 1: Build Angular application
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Copy .npmrc if exists (optional for private registry)
# COPY .npmrc* ./

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Configure pnpm for better performance and retry
RUN pnpm config set network-timeout 300000 && \
    pnpm config set fetch-retries 5 && \
    pnpm config set fetch-retry-mintimeout 20000 && \
    pnpm config set fetch-retry-maxtimeout 120000

# Install dependencies with retry and better error handling
RUN pnpm install --no-frozen-lockfile || \
    pnpm install

# Copy project files
COPY . .

# Build the dashboard application for production
RUN pnpm run build:prod

# Stage 2: Serve with Nginx
FROM nginx:1.27-alpine

# Install dumb-init and gettext for envsubst
RUN apk add --no-cache dumb-init gettext

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy environment template and entrypoint script
#COPY deployment/env.template.js /etc/nginx/env.template.js
#COPY deployment/docker-entrypoint.sh /docker-entrypoint.sh
#RUN chmod +x /docker-entrypoint.sh

# Copy built application from builder stage
# Angular 20+ with esbuild outputs to dist/dashboard/browser
COPY --from=builder /app/dist/remote-module-x/browser /usr/share/nginx/html

# Note: remoteEntry.json should already be in the output directory from Native Federation build

# Create nginx user and set permissions
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

# Switch to non-root user
USER nginx

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/ || exit 1

# Use dumb-init to handle signals properly and run entrypoint script
ENTRYPOINT ["/usr/bin/dumb-init", "--", "/docker-entrypoint.sh"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
