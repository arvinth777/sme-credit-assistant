# Backend Setup Guide - AWS Bedrock Integration

This guide explains how to set up the backend server for the SME Credit Assistant with AWS Bedrock integration.

## 🏗️ Architecture Overview

```
Frontend (Next.js) → Backend (Express) → AWS Bedrock → Response
```

- **Frontend**: Handles file uploads and displays results
- **Backend**: Processes PDFs and manages AWS Bedrock API calls
- **AWS Bedrock**: Provides AI processing capabilities

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **AWS Account** with Bedrock access
3. **AWS CLI** configured
4. **npm** or **yarn**

## 🚀 Quick Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key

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
```

### 3. Configure AWS Bedrock

#### Step 1: Enable Bedrock Access

1. Go to AWS Console → Amazon Bedrock
2. Click "Get started"
3. Accept the terms and conditions
4. Enable the Titan models:
   - **Amazon Titan Text G1 Express** (`amazon.titan-text-express-v1`) - for text processing
   - **Amazon Titan Embeddings G1 Text** (`amazon.titan-embed-text-v1`) - for embeddings (optional)

#### Step 2: Create IAM User

1. Go to AWS Console → IAM
2. Create a new user with programmatic access
3. Attach the following policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "bedrock:InvokeModel",
                "bedrock:InvokeModelWithResponseStream"
            ],
            "Resource": [
                "arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-text-express-v1",
                "arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v1"
            ]
        }
    ]
}
```

#### Step 3: Get Access Keys

1. Create access keys for the IAM user
2. Add them to your `.env` file

### 4. Start the Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3001`

### 5. Update Frontend Configuration

Add to your frontend `.env.local`:

```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

## 🔧 API Endpoints

### Health Check
```
GET /api/health
```

### PDF Processing
```
POST /api/process-pdf
Content-Type: multipart/form-data
Body: pdf file
```

### Document Classification
```
POST /api/classify-document
Content-Type: multipart/form-data
Body: document file
```

## 🧪 Testing the Setup

### 1. Test Health Endpoint

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

### 2. Test PDF Processing

```bash
curl -X POST \
  http://localhost:3001/api/process-pdf \
  -H 'Content-Type: multipart/form-data' \
  -F 'pdf=@/path/to/your/bank-statement.pdf'
```

Expected response:
```json
{
  "success": true,
  "data": [
    {
      "month": "2024-01",
      "inflows": 1500000,
      "outflows": 1200000,
      "closing_balance": 500000
    }
  ],
  "confidence": 0.85,
  "processingTime": 2500,
  "message": "PDF processed successfully"
}
```

## 🔒 Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use different credentials for development and production
- Rotate AWS access keys regularly

### 2. Rate Limiting
- The backend includes rate limiting (100 requests per 15 minutes)
- Adjust limits in `.env` as needed

### 3. CORS Configuration
- Configure `FRONTEND_URL` in `.env` to restrict CORS
- Only allow trusted domains

### 4. File Upload Security
- File size limit: 20MB
- Only PDF files allowed
- File validation on both frontend and backend

## 🚀 Production Deployment

### 1. Environment Setup

```bash
# Production environment variables
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-domain.com
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_production_access_key
AWS_SECRET_ACCESS_KEY=your_production_secret_key
BEDROCK_MODEL_ID=amazon.titan-text-express-v1
```

### 2. Process Management

Use PM2 for production:

```bash
npm install -g pm2
pm2 start server.js --name "sme-backend"
pm2 save
pm2 startup
```

### 3. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🐛 Troubleshooting

### Common Issues

#### 1. AWS Bedrock Access Denied
```
Error: AccessDeniedException
```
**Solution**: 
- Check IAM permissions
- Verify Bedrock is enabled in your region
- Ensure the model is available

#### 2. CORS Errors
```
Error: CORS policy blocked
```
**Solution**:
- Check `FRONTEND_URL` in backend `.env`
- Verify frontend URL matches exactly

#### 3. File Upload Errors
```
Error: File too large
```
**Solution**:
- Check file size (max 20MB)
- Verify file is PDF format

#### 4. Memory Issues
```
Error: JavaScript heap out of memory
```
**Solution**:
- Increase Node.js memory: `node --max-old-space-size=4096 server.js`
- Optimize PDF processing for large files

### Debug Mode

Enable debug logging:

```bash
ENABLE_DEBUG_LOGGING=true
LOG_LEVEL=debug
```

### Logs

Check logs for detailed error information:

```bash
# PM2 logs
pm2 logs sme-backend

# Direct logs
npm run dev
```

## 📊 Monitoring

### 1. Health Monitoring

The `/api/health` endpoint provides basic health information.

### 2. Performance Monitoring

Consider adding:
- AWS CloudWatch for AWS service monitoring
- Application performance monitoring (APM)
- Error tracking (Sentry, etc.)

### 3. Metrics to Track

- PDF processing time
- Success/failure rates
- AWS Bedrock API usage
- File upload sizes
- Error rates by type

## 🔄 Updates and Maintenance

### 1. Dependencies

Regularly update dependencies:

```bash
npm audit
npm update
```

### 2. AWS Bedrock Models

Monitor for new model versions and update `BEDROCK_MODEL_ID` as needed.

### 3. Security Updates

- Keep Node.js updated
- Monitor security advisories
- Update dependencies with security patches

## 📞 Support

For issues:

1. Check the troubleshooting section
2. Review logs for error details
3. Verify AWS configuration
4. Test with a simple PDF first
5. Check network connectivity

## 🔗 Related Documentation

- [AWS Bedrock Documentation](https://docs.aws.amazon.com/bedrock/)
- [Express.js Documentation](https://expressjs.com/)
- [Multer Documentation](https://github.com/expressjs/multer)
- [AWS SDK Documentation](https://docs.aws.amazon.com/sdk-for-javascript/)
