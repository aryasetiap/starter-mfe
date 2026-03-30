# Stage 1: Build Angular application
FROM node:22-alpine AS builder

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

# Install dependencies
RUN CI=true pnpm install --no-frozen-lockfile || \
    CI=true pnpm install

# Copy project files
COPY . .

# Generate angular.json from remote.config.json, then build for production
RUN node generate-angular-json.js && \
    pnpm run build:prod

# Stage 2: Serve with Nginx
FROM nginx:1.27-alpine

# Install dumb-init and gettext for envsubst
RUN apk add --no-cache dumb-init gettext

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built application from builder stage
# Angular 20+ with esbuild outputs to dist/remote-starter/browser
COPY --from=builder /app/dist/remote-starter/browser /usr/share/nginx/html

# Create an unversioned styles.css alias so the remote-entry element can
# load styles without needing to fetch and parse index.html at runtime.
# Production builds hash the filename (e.g. styles-BXnlZrPi.css).
RUN STYLES=$(find /usr/share/nginx/html -maxdepth 1 -name 'styles-*.css' | head -1) && \
    if [ -n "$STYLES" ]; then cp "$STYLES" /usr/share/nginx/html/styles.css; fi

# Set permissions for non-root nginx user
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

# Use dumb-init to handle signals properly
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
