# AI Integration for PDF Processing

This document explains how to set up and use the AI-powered PDF processing feature in the SME Credit Assistant.

## Overview

The application now supports processing bank statements in PDF format using AI vision models. This allows users to upload PDF bank statements directly, and the AI will extract transaction data automatically.

## Features

- **PDF Bank Statement Processing**: Upload PDF bank statements and extract transaction data
- **AI-Powered Extraction**: Uses vision models to read and parse PDF content
- **Data Validation**: Validates extracted data for accuracy and completeness
- **Confidence Scoring**: Provides confidence levels for extracted data
- **Retry Logic**: Automatic retry with exponential backoff for failed requests
- **Configurable Prompts**: Customizable prompts for different document types

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in your project root and add the following variables:

```bash
# AI Service Configuration
NEXT_PUBLIC_AI_API_KEY=your_api_key_here
NEXT_PUBLIC_AI_API_ENDPOINT=https://api.openai.com/v1/chat/completions
NEXT_PUBLIC_AI_MODEL=gpt-4-vision-preview
```

### 2. API Provider Setup

The application is configured to work with OpenAI's GPT-4 Vision API. To use a different provider:

1. Update the `API_ENDPOINT` in your environment variables
2. Modify the request format in `src/lib/ai-service.ts` if needed
3. Update the response parsing logic if the API response format differs

### 3. Alternative AI Providers

You can easily integrate with other AI providers by modifying the `makeAPICall` method in `src/lib/ai-service.ts`:

#### Example: Google Gemini
```typescript
// In src/lib/ai-service.ts
private async makeAPICall(requestBody: any) {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
    },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: requestBody.messages[0].content[0].text },
          { inline_data: { mime_type: 'application/pdf', data: base64Data } }
        ]
      }]
    }),
  });
  // Parse response accordingly
}
```

#### Example: Anthropic Claude
```typescript
// In src/lib/ai-service.ts
private async makeAPICall(requestBody: any) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: requestBody.messages[0].content[0].text },
          { type: 'image', source: { type: 'base64', data: base64Data, media_type: 'application/pdf' } }
        ]
      }]
    }),
  });
  // Parse response accordingly
}
```

## Usage

### 1. Upload PDF Bank Statement

1. Navigate to the Upload step in the application
2. Click on the Bank Statement upload area
3. Select a PDF file (up to 20MB)
4. The application will automatically detect it's a PDF and show the AI processor

### 2. AI Processing

1. Click "Process with AI" to start the extraction
2. The system will show progress through these steps:
   - Upload PDF
   - Extract Text
   - Parse Transactions
   - Validate Data
   - Complete

### 3. Review Results

1. After processing, review the extracted data
2. Check the confidence score
3. Proceed to the next step in the workflow

## Configuration

### Customizing Prompts

You can customize the AI prompts by modifying the `PROMPTS` object in `src/lib/config.ts`:

```typescript
export const PROMPTS = {
  BANK_STATEMENT: `Your custom prompt here...`,
  GST_RETURN: `Your custom prompt here...`,
  PL_STATEMENT: `Your custom prompt here...`,
};
```

### Adjusting Processing Parameters

Modify the `AI_CONFIG` object in `src/lib/config.ts`:

```typescript
export const AI_CONFIG = {
  MAX_TOKENS: 4000,        // Maximum tokens for AI response
  TEMPERATURE: 0.1,        // AI creativity level (0-1)
  MAX_RETRIES: 3,          // Number of retry attempts
  MAX_PDF_SIZE: 20 * 1024 * 1024, // Maximum PDF file size
};
```

### Feature Flags

Control feature availability using the `FEATURES` object:

```typescript
export const FEATURES = {
  PDF_PROCESSING: true,           // Enable/disable PDF processing
  AI_ENHANCED_EXTRACTION: true,   // Enable/disable AI extraction
  CONFIDENCE_SCORING: true,       // Enable/disable confidence scoring
  DATA_VALIDATION: true,          // Enable/disable data validation
};
```

## Error Handling

The AI service includes comprehensive error handling:

- **API Errors**: Automatic retry with exponential backoff
- **Validation Errors**: Data validation with detailed error messages
- **File Errors**: File size and format validation
- **Network Errors**: Connection timeout and retry logic

## Security Considerations

1. **API Key Security**: Never expose API keys in client-side code for production
2. **File Upload Limits**: Implement proper file size and type restrictions
3. **Data Privacy**: Ensure sensitive financial data is handled securely
4. **Rate Limiting**: Implement rate limiting for API calls

## Troubleshooting

### Common Issues

1. **"AI service is not configured"**
   - Check that environment variables are set correctly
   - Verify API key is valid and has proper permissions

2. **"Failed to process PDF"**
   - Check file size (must be under 20MB)
   - Verify PDF is not password-protected
   - Ensure PDF contains readable text (not just images)

3. **"Invalid response format"**
   - Check API endpoint configuration
   - Verify API response format matches expected structure

### Debug Mode

Enable debug logging by adding to your environment variables:

```bash
NEXT_PUBLIC_DEBUG_AI=true
```

This will log detailed information about API requests and responses.

## Performance Optimization

1. **File Size**: Keep PDF files under 10MB for optimal performance
2. **Image Quality**: Ensure PDF text is clear and readable
3. **Batch Processing**: Consider implementing batch processing for multiple files
4. **Caching**: Implement caching for processed results

## Future Enhancements

Potential improvements for the AI integration:

1. **Multi-language Support**: Support for different languages in bank statements
2. **OCR Enhancement**: Better handling of image-based PDFs
3. **Template Recognition**: Automatic detection of different bank statement formats
4. **Real-time Processing**: WebSocket-based real-time processing updates
5. **Batch Processing**: Process multiple PDFs simultaneously
6. **Custom Models**: Fine-tuned models for specific bank formats

## Support

For issues or questions about the AI integration:

1. Check the troubleshooting section above
2. Review the console logs for detailed error messages
3. Verify your API configuration and credentials
4. Test with a simple PDF first to isolate issues
