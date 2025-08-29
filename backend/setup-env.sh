#!/bin/bash

echo "🔧 Setting up Backend Environment..."

# Check if .env file exists
if [ -f ".env" ]; then
    echo "⚠️  .env file already exists"
    echo "📝 Please update it with your AWS credentials:"
    echo "   - AWS_ACCESS_KEY_ID"
    echo "   - AWS_SECRET_ACCESS_KEY"
else
    echo "📝 Creating .env file template..."
    cat > .env << EOF
# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here

# AWS Bedrock Configuration
BEDROCK_MODEL_ID=amazon.titan-text-express-v1
BEDROCK_MAX_TOKENS=4000
BEDROCK_TEMPERATURE=0.1

# Security
JWT_SECRET=your_jwt_secret_here
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
ENABLE_DEBUG_LOGGING=false
EOF
    echo "✅ Created .env file template"
fi

echo ""
echo "🔑 Next steps:"
echo "1. Get your AWS credentials from AWS Console → IAM"
echo "2. Update the .env file with your actual credentials"
echo "3. Run: npm run dev"
echo "4. Test with: node test-titan.js"
