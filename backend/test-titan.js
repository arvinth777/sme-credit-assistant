const AWS = require('aws-sdk');
require('dotenv').config();

// Configure AWS
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

// Initialize Bedrock client
const bedrock = new AWS.BedrockRuntime();

async function testTitanModels() {
  console.log('🔍 Testing Titan Models Availability...\n');

  // Test 1: Check if we can list available models
  console.log('📋 Step 1: Checking available Titan models...');
  
  const titanModels = [
    'amazon.titan-text-express-v1',
    'amazon.titan-text-lite-v1', 
    'amazon.titan-embed-text-v1',
    'amazon.titan-embed-image-v1'
  ];

  for (const modelId of titanModels) {
    try {
      console.log(`\n🧪 Testing model: ${modelId}`);
      
      // Simple test prompt
      const testPrompt = "Hello, this is a test. Please respond with 'Titan model is working!'";
      
      const requestBody = {
        inputText: testPrompt,
        textGenerationConfig: {
          maxTokenCount: 100,
          temperature: 0.1,
          topP: 0.9,
          stopSequences: []
        }
      };

      console.log('📤 Sending request to Bedrock...');
      
      const response = await bedrock.invokeModel({
        modelId: modelId,
        body: JSON.stringify(requestBody),
        contentType: 'application/json',
        accept: 'application/json'
      }).promise();

      const responseBody = JSON.parse(response.body.toString());
      
      if (responseBody.results && responseBody.results[0]) {
        console.log(`✅ SUCCESS: ${modelId} is working!`);
        console.log(`📝 Response: ${responseBody.results[0].outputText}`);
      } else {
        console.log(`❌ FAILED: ${modelId} - No response data`);
      }

    } catch (error) {
      console.log(`❌ FAILED: ${modelId} - ${error.message}`);
      
      if (error.code === 'AccessDeniedException') {
        console.log('   💡 This means the model is not enabled or you lack permissions');
      } else if (error.code === 'ValidationException') {
        console.log('   💡 This means the model ID is invalid');
      }
    }
  }

  // Test 2: Test the specific model we're using
  console.log('\n🎯 Step 2: Testing our configured model...');
  
  const configuredModel = process.env.BEDROCK_MODEL_ID || 'amazon.titan-text-express-v1';
  console.log(`Using model: ${configuredModel}`);
  
  try {
    const testPrompt = `Please analyze this bank statement text and extract monthly data:

BANK STATEMENT:
Date: 2024-01-15, Description: Salary Credit, Amount: 50000, Balance: 50000
Date: 2024-01-20, Description: Rent Payment, Amount: -15000, Balance: 35000
Date: 2024-02-01, Description: Salary Credit, Amount: 50000, Balance: 85000
Date: 2024-02-15, Description: Utilities, Amount: -5000, Balance: 80000

Please return the data in this JSON format:
[{"month": "2024-01", "inflows": 50000, "outflows": 15000, "closing_balance": 35000}]`;

    const requestBody = {
      inputText: testPrompt,
      textGenerationConfig: {
        maxTokenCount: 500,
        temperature: 0.1,
        topP: 0.9,
        stopSequences: []
      }
    };

    console.log('📤 Testing bank statement processing...');
    
    const response = await bedrock.invokeModel({
      modelId: configuredModel,
      body: JSON.stringify(requestBody),
      contentType: 'application/json',
      accept: 'application/json'
    }).promise();

    const responseBody = JSON.parse(response.body.toString());
    
    if (responseBody.results && responseBody.results[0]) {
      console.log('✅ SUCCESS: Model is working for bank statement processing!');
      console.log('📝 Response:');
      console.log(responseBody.results[0].outputText);
      
      // Try to parse JSON response
      try {
        const jsonMatch = responseBody.results[0].outputText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedData = JSON.parse(jsonMatch[0]);
          console.log('✅ JSON parsing successful!');
          console.log('📊 Parsed data:', JSON.stringify(parsedData, null, 2));
        } else {
          console.log('⚠️  No JSON array found in response');
        }
      } catch (parseError) {
        console.log('❌ JSON parsing failed:', parseError.message);
      }
    }

  } catch (error) {
    console.log(`❌ FAILED: ${error.message}`);
  }

  // Test 3: Check AWS credentials
  console.log('\n🔐 Step 3: Checking AWS credentials...');
  
  try {
    const sts = new AWS.STS();
    const identity = await sts.getCallerIdentity().promise();
    console.log('✅ AWS credentials are valid');
    console.log(`   Account: ${identity.Account}`);
    console.log(`   User ID: ${identity.UserId}`);
    console.log(`   ARN: ${identity.Arn}`);
  } catch (error) {
    console.log('❌ AWS credentials are invalid:', error.message);
  }

  console.log('\n📋 Summary:');
  console.log('- If you see SUCCESS messages, your Titan model is working!');
  console.log('- If you see FAILED messages, check your AWS setup');
  console.log('- Make sure you have enabled the Titan models in AWS Bedrock console');
}

// Run the test
testTitanModels().catch(console.error);
