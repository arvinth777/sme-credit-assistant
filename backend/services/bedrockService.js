const AWS = require('aws-sdk');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');

// Configure AWS
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

// Initialize Bedrock client
const bedrock = new AWS.BedrockRuntime();

class BedrockService {
  constructor() {
    this.modelId = process.env.BEDROCK_MODEL_ID || 'amazon.titan-text-express-v1';
    this.maxTokens = parseInt(process.env.BEDROCK_MAX_TOKENS) || 4000;
    this.temperature = parseFloat(process.env.BEDROCK_TEMPERATURE) || 0.1;
  }

  /**
   * Process PDF with AWS Bedrock
   */
  async processPDFWithBedrock(pdfBuffer, filename) {
    const startTime = Date.now();
    
    try {
      console.log(`Starting PDF processing for: ${filename}`);

      // Step 1: Extract text from PDF
      const extractedText = await this.extractTextFromPDF(pdfBuffer);
      
      if (!extractedText || extractedText.trim().length === 0) {
        throw new Error('No text could be extracted from the PDF');
      }

      console.log(`Extracted ${extractedText.length} characters from PDF`);

      // Step 2: Process with Bedrock
      const bedrockResult = await this.callBedrockAPI(extractedText, filename);
      
      // Step 3: Parse and validate the response
      const parsedData = this.parseBedrockResponse(bedrockResult);
      
      // Step 4: Validate the extracted data
      const validation = this.validateExtractedData(parsedData);
      
      const processingTime = Date.now() - startTime;
      
      return {
        success: true,
        data: parsedData,
        confidence: this.calculateConfidence(validation, extractedText),
        processingTime,
        validation
      };

    } catch (error) {
      console.error('Bedrock processing error:', error);
      throw new Error(`PDF processing failed: ${error.message}`);
    }
  }

  /**
   * Extract text from PDF buffer
   */
  async extractTextFromPDF(pdfBuffer) {
    try {
      const data = await pdfParse(pdfBuffer);
      return data.text;
    } catch (error) {
      console.error('PDF text extraction error:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  /**
   * Call AWS Bedrock API
   */
  async callBedrockAPI(text, filename) {
    const prompt = this.buildPrompt(text, filename);
    
    const requestBody = {
      inputText: prompt,
      textGenerationConfig: {
        maxTokenCount: this.maxTokens,
        temperature: this.temperature,
        topP: 0.9,
        stopSequences: []
      }
    };

    try {
      console.log('Calling AWS Bedrock API with Titan model...');
      
      const response = await bedrock.invokeModel({
        modelId: this.modelId,
        body: JSON.stringify(requestBody),
        contentType: 'application/json',
        accept: 'application/json'
      }).promise();

      const responseBody = JSON.parse(response.body.toString());
      return responseBody.results[0].outputText;

    } catch (error) {
      console.error('Bedrock API error:', error);
      throw new Error(`AWS Bedrock API call failed: ${error.message}`);
    }
  }

  /**
   * Build prompt for bank statement processing
   */
  buildPrompt(text, filename) {
    return `Please analyze this bank statement and extract the following information:

BANK STATEMENT TEXT:
${text.substring(0, 8000)}${text.length > 8000 ? '...' : ''}

INSTRUCTIONS:
1. Extract all transactions with the following fields:
   - Date (in YYYY-MM-DD format)
   - Description
   - Debit amount (if any)
   - Credit amount (if any)
   - Running balance

2. Aggregate the data by month and provide:
   - Month (YYYY-MM format)
   - Total inflows (sum of all credits)
   - Total outflows (sum of all debits)
   - Closing balance (last balance of the month)

3. Return the data in this exact JSON format:
[
  {
    "month": "2024-01",
    "inflows": 1500000,
    "outflows": 1200000,
    "closing_balance": 500000
  }
]

IMPORTANT:
- All amounts must be numbers (no currency symbols)
- Dates must be in YYYY-MM format for months
- If any field is missing or unclear, use 0 as default value
- Ensure the JSON is valid and properly formatted
- Only return the JSON array, no additional text

Please process this bank statement and return the monthly aggregated data in the specified JSON format.`;
  }

  /**
   * Parse Bedrock response
   */
  parseBedrockResponse(response) {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON array found in response');
      }

      const parsedData = JSON.parse(jsonMatch[0]);
      
      // Validate and transform the data
      return parsedData.map((item, index) => ({
        month: item.month,
        inflows: Number(item.inflows) || 0,
        outflows: Number(item.outflows) || 0,
        closing_balance: Number(item.closing_balance) || 0
      }));

    } catch (error) {
      console.error('Response parsing error:', error);
      throw new Error('Invalid response format from AI service');
    }
  }

  /**
   * Validate extracted data
   */
  validateExtractedData(data) {
    const issues = [];

    if (!Array.isArray(data) || data.length === 0) {
      issues.push('No data extracted');
      return { isValid: false, issues };
    }

    data.forEach((item, index) => {
      if (!item.month || !/^\d{4}-\d{2}$/.test(item.month)) {
        issues.push(`Invalid month format at index ${index}: ${item.month}`);
      }
      
      if (typeof item.inflows !== 'number' || item.inflows < 0) {
        issues.push(`Invalid inflows at index ${index}: ${item.inflows}`);
      }
      
      if (typeof item.outflows !== 'number' || item.outflows < 0) {
        issues.push(`Invalid outflows at index ${index}: ${item.outflows}`);
      }
      
      if (typeof item.closing_balance !== 'number') {
        issues.push(`Invalid closing balance at index ${index}: ${item.closing_balance}`);
      }
    });

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * Calculate confidence score
   */
  calculateConfidence(validation, extractedText) {
    let confidence = 0.8; // Base confidence

    // Reduce confidence for validation issues
    if (!validation.isValid) {
      confidence -= validation.issues.length * 0.1;
    }

    // Adjust confidence based on text length
    if (extractedText.length < 100) {
      confidence -= 0.3;
    } else if (extractedText.length > 5000) {
      confidence += 0.1;
    }

    return Math.max(0.1, Math.min(1.0, confidence));
  }

  /**
   * Generate embeddings for document classification
   */
  async generateEmbeddings(text) {
    try {
      const requestBody = {
        inputText: text
      };

      const response = await bedrock.invokeModel({
        modelId: 'amazon.titan-embed-text-v1',
        body: JSON.stringify(requestBody),
        contentType: 'application/json',
        accept: 'application/json'
      }).promise();

      const responseBody = JSON.parse(response.body.toString());
      return {
        embeddings: responseBody.embedding,
        model: 'amazon.titan-embed-text-v1'
      };
    } catch (error) {
      console.error('Embedding generation error:', error);
      throw new Error(`Failed to generate embeddings: ${error.message}`);
    }
  }

  /**
   * Classify document type using embeddings
   */
  async classifyDocument(text) {
    // TODO: Implement document classification
    // This would compare embeddings with known document types
    return {
      documentType: 'bank_statement',
      confidence: 0.95
    };
  }
}

// Export singleton instance
const bedrockService = new BedrockService();

// Export the main processing function
const processPDFWithBedrock = async (pdfBuffer, filename) => {
  return await bedrockService.processPDFWithBedrock(pdfBuffer, filename);
};

module.exports = {
  processPDFWithBedrock,
  BedrockService
};
