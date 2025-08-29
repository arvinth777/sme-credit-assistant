const AWS = require('aws-sdk');
require('dotenv').config();

// Configure AWS
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

// Initialize Bedrock client
const bedrock = new AWS.Bedrock();

async function listAvailableModels() {
  console.log('🔍 Checking Available Bedrock Models...\n');

  try {
    // List foundation models
    console.log('📋 Foundation Models:');
    const foundationModels = await bedrock.listFoundationModels().promise();
    
    const titanModels = foundationModels.modelSummaries.filter(model => 
      model.modelId.includes('titan')
    );

    if (titanModels.length > 0) {
      console.log('\n🎯 Available Titan Models:');
      titanModels.forEach(model => {
        console.log(`   ✅ ${model.modelId}`);
        console.log(`      Name: ${model.modelName}`);
        console.log(`      Provider: ${model.providerName}`);
        console.log(`      Status: ${model.modelLifecycle.status}`);
        console.log('');
      });
    } else {
      console.log('❌ No Titan models found. You may need to enable them in AWS Bedrock console.');
    }

    // List all models
    console.log('📋 All Available Models:');
    foundationModels.modelSummaries.forEach(model => {
      const status = model.modelLifecycle.status === 'ACTIVE' ? '✅' : '❌';
      console.log(`   ${status} ${model.modelId} (${model.providerName})`);
    });

  } catch (error) {
    console.error('❌ Error listing models:', error.message);
    
    if (error.code === 'AccessDeniedException') {
      console.log('\n💡 You may need to:');
      console.log('   1. Enable Bedrock access in your AWS account');
      console.log('   2. Add bedrock:ListFoundationModels permission to your IAM user');
    }
  }
}

// Run the test
listAvailableModels().catch(console.error);
