#!/bin/sh
set -e

echo "🚀 Starting starter.mfe..."

# Set default values if not provided
export STARTER_API_URL=${STARTER_API_URL:-http://localhost:5000}
export PRODUCTION=${PRODUCTION:-true}

echo "📝 Generating runtime configuration..."

# Generate env.js from template
envsubst < /etc/nginx/env.template.js > /usr/share/nginx/html/env.js

echo "✅ Configuration complete!"
echo "🌐 Starting nginx..."

# Execute CMD
exec "$@"
