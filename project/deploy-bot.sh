#!/bin/bash

# Bot Function Deployment Script for Nhost
# Make sure you have nhost CLI installed: npm install -g nhost

echo "🚀 Deploying Bot Function to Nhost..."

# Check if nhost CLI is installed
if ! command -v nhost &> /dev/null; then
    echo "❌ Nhost CLI not found. Installing..."
    npm install -g nhost
fi

# Check if we're in the right directory
if [ ! -f "functions/bot/index.ts" ]; then
    echo "❌ Bot function not found. Make sure you're in the project root directory."
    exit 1
fi

# Deploy the bot function
echo "📦 Deploying bot function..."
nhost functions deploy bot

if [ $? -eq 0 ]; then
    echo "✅ Bot function deployed successfully!"
    echo "🌐 Function URL: https://$(nhost config get subdomain).functions.$(nhost config get region).nhost.run/v1/bot"
else
    echo "❌ Failed to deploy bot function"
    exit 1
fi

echo "🎉 Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Update src/config.ts with your actual endpoints"
echo "2. Set up your database schema using database/setup.sql"
echo "3. Import database/metadata.yaml in Hasura console"
echo "4. Run 'npm run dev' to start your application"
