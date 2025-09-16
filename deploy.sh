#!/bin/bash

# VPN Proxy Manager - Cloudflare Workers Deployment Script
# This script automates the deployment process

set -e

echo "🚀 VPN Proxy Manager - Cloudflare Workers Deployment"
echo "=================================================="

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI is not installed. Please install it first:"
    echo "npm install -g wrangler"
    exit 1
fi

# Check if user is logged in to Cloudflare
echo "🔍 Checking Cloudflare authentication..."
if ! wrangler whoami &> /dev/null; then
    echo "❌ Not logged in to Cloudflare. Please login:"
    wrangler login
fi

# Get user information
echo "👤 Getting user information..."
wrangler whoami

# Function to create KV namespace if it doesn't exist
create_kv_namespace() {
    local binding_name=$1
    local namespace_id=$(wrangler kv:namespace list | grep "$binding_name" | awk '{print $1}')
    
    if [ -z "$namespace_id" ]; then
        echo "📦 Creating KV namespace for $binding_name..."
        namespace_id=$(wrangler kv:namespace create "$binding_name" | grep "id" | awk '{print $3}')
        echo "✅ Created KV namespace: $namespace_id"
    else
        echo "✅ KV namespace already exists: $namespace_id"
    fi
    
    echo "$namespace_id"
}

# Create KV namespaces
echo "🗄️ Setting up KV namespaces..."
PROXIES_NAMESPACE_ID=$(create_kv_namespace "VPN_PROXIES")
ACCOUNTS_NAMESPACE_ID=$(create_kv_namespace "VPN_ACCOUNTS")

# Update wrangler.toml with actual namespace IDs
echo "⚙️ Updating configuration..."
cat > wrangler.toml << EOF
name = "vpn-proxy-manager"
main = "worker.js"
compatibility_date = "2024-01-01"

# KV Namespaces for data storage
[[kv_namespaces]]
binding = "VPN_PROXIES"
id = "$PROXIES_NAMESPACE_ID"

[[kv_namespaces]]
binding = "VPN_ACCOUNTS"
id = "$ACCOUNTS_NAMESPACE_ID"

# Environment variables
[env.production.vars]
HOSTNAME = "vpn-proxy-manager"

# Development environment
[env.development]
[[env.development.kv_namespaces]]
binding = "VPN_PROXIES"
id = "$PROXIES_NAMESPACE_ID"

[[env.development.kv_namespaces]]
binding = "VPN_ACCOUNTS"
id = "$ACCOUNTS_NAMESPACE_ID"
EOF

echo "✅ Configuration updated"

# Install dependencies if needed
if [ ! -f "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Deploy to Cloudflare Workers
echo "🚀 Deploying to Cloudflare Workers..."
wrangler deploy

if [ $? -eq 0 ]; then
    echo "✅ Deployment successful!"
    
    # Get the worker URL
    WORKER_URL=$(wrangler deployments list | head -n 1 | awk '{print $3}')
    
    echo ""
    echo "🎉 VPN Proxy Manager is now live!"
    echo "=================================="
    echo "📱 Main Application: $WORKER_URL"
    echo "📊 Dashboard: $WORKER_URL/dashboard"
    echo "🔗 API Health Check: $WORKER_URL/api/health"
    echo ""
    echo "📚 API Documentation:"
    echo "  - GET $WORKER_URL/api/proxies"
    echo "  - POST $WORKER_URL/api/vpn/generate"
    echo "  - GET $WORKER_URL/api/stats"
    echo ""
    echo "🛠️ Management Commands:"
    echo "  - wrangler dev          # Development server"
    echo "  - wrangler deploy       # Deploy to production"
    echo "  - wrangler tail         # View logs"
    echo ""
    echo "📊 KV Storage Management:"
    echo "  - wrangler kv:namespace list VPN_PROXIES"
    echo "  - wrangler kv:namespace list VPN_ACCOUNTS"
    echo ""
    echo "🔒 Security Notes:"
    echo "  - All data is stored in Cloudflare KV"
    echo "  - HTTPS is enforced for all connections"
    echo "  - No sensitive data is logged"
    echo ""
    echo "🎯 Next Steps:"
    echo "  1. Test the application at the URLs above"
    echo "  2. Configure custom domain if needed"
    echo "  3. Set up monitoring and alerts"
    echo "  4. Review API usage and limits"
    
else
    echo "❌ Deployment failed. Please check the error messages above."
    exit 1
fi