# 🔍 Titan Model Verification Guide

This guide will help you verify that your Titan models are working correctly.

## 📋 Prerequisites Checklist

Before testing, ensure you have:

- [ ] AWS Account with Bedrock access
- [ ] Titan models enabled in AWS Bedrock console
- [ ] IAM user with proper permissions
- [ ] AWS access keys configured
- [ ] `.env` file with credentials

## 🚀 Step-by-Step Verification

### Step 1: Check Your .env File

Make sure your `backend/.env` file has these fields filled:

```bash
AWS_ACCESS_KEY_ID=your_actual_access_key_id
AWS_SECRET_ACCESS_KEY=your_actual_secret_access_key
AWS_REGION=us-east-1
BEDROCK_MODEL_ID=amazon.titan-text-express-v1
```

### Step 2: List Available Models

Run this command to see what models are available:

```bash
node list-models.js
```

**Expected Output:**
```
🎯 Available Titan Models:
   ✅ amazon.titan-text-express-v1
   ✅ amazon.titan-embed-text-v1
```

**If you see errors:**
- Check your AWS credentials
- Ensure Bedrock is enabled in your region
- Verify IAM permissions

### Step 3: Test Titan Model Functionality

Run the comprehensive test:

```bash
node test-titan.js
```

**Expected Output:**
```
✅ SUCCESS: amazon.titan-text-express-v1 is working!
📝 Response: Titan model is working!

✅ SUCCESS: Model is working for bank statement processing!
📝 Response: [{"month": "2024-01", "inflows": 50000, "outflows": 15000, "closing_balance": 35000}]
```

### Step 4: Test with Real PDF

1. Start the backend server:
```bash
npm run dev
```

2. Upload a PDF through your frontend
3. Check the backend logs for Titan processing

## 🔧 Troubleshooting

### Issue: "Missing credentials"
**Solution:** Update your `.env` file with correct AWS credentials

### Issue: "AccessDeniedException"
**Solution:** 
1. Check IAM permissions
2. Ensure Titan models are enabled in Bedrock console
3. Verify you're in the correct AWS region

### Issue: "ValidationException"
**Solution:** Check that the model ID is correct in your `.env` file

### Issue: "Model not found"
**Solution:** Enable the Titan models in AWS Bedrock console

## 🎯 What to Look For

### ✅ Success Indicators:
- Models listed in `list-models.js` output
- "SUCCESS" messages in `test-titan.js`
- JSON responses with structured data
- Backend processes PDFs without errors

### ❌ Failure Indicators:
- "FAILED" messages
- Access denied errors
- No models listed
- Invalid model ID errors

## 📊 Expected Titan Model Performance

When working correctly, Titan Text G1 Express should:

- **Response Time:** 2-5 seconds for typical requests
- **JSON Output:** Clean, structured data
- **Accuracy:** High accuracy for financial data extraction
- **Token Usage:** Efficient token consumption

## 🔍 Debug Mode

Enable debug logging by adding to your `.env`:

```bash
ENABLE_DEBUG_LOGGING=true
LOG_LEVEL=debug
```

This will show detailed API requests and responses.

## 📞 Next Steps

Once verification is complete:

1. **Start the backend:** `npm run dev`
2. **Update frontend:** Add `NEXT_PUBLIC_BACKEND_URL=http://localhost:3001` to frontend `.env.local`
3. **Test full flow:** Upload a PDF through your frontend
4. **Monitor logs:** Check backend console for processing details

## 🎉 Success!

If all tests pass, your Titan model is working correctly and ready to process PDF bank statements!
