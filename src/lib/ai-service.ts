import { BankMonthly } from './types';
import { AI_CONFIG } from './config';

export interface AIProcessingResult {
  success: boolean;
  data?: BankMonthly[];
  error?: string;
  confidence?: number;
}

export interface PDFProcessingOptions {
  apiKey?: string;
  apiEndpoint?: string;
  model?: string;
  maxRetries?: number;
}

export class AIService {
  private backendUrl: string;
  private maxRetries: number;

  constructor(options: PDFProcessingOptions = {}) {
    this.backendUrl = options.apiEndpoint || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    this.maxRetries = options.maxRetries || AI_CONFIG.MAX_RETRIES;
  }

  /**
   * Process a PDF bank statement using AI
   */
  async processBankStatementPDF(
    file: File
  ): Promise<AIProcessingResult> {
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('pdf', file);

      // Make API call to backend
      const response = await this.makeBackendAPICall('/api/process-pdf', formData);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Failed to process PDF'
        };
      }

      return {
        success: true,
        data: response.data,
        confidence: response.confidence || 0.8
      };

    } catch (error) {
      console.error('AI processing error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }





  /**
   * Make API call to backend with retry logic
   */
  private async makeBackendAPICall(endpoint: string, formData: FormData): Promise<{ success: boolean; data?: BankMonthly[]; error?: string; confidence?: number }> {
    let lastError: string = '';

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.backendUrl}${endpoint}`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `API request failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        return {
          success: true,
          data: data.data,
          confidence: data.confidence || 0.8
        };

      } catch (error) {
        lastError = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`Backend API attempt ${attempt} failed:`, lastError);
        
        if (attempt < this.maxRetries) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    return {
      success: false,
      error: `All ${this.maxRetries} attempts failed. Last error: ${lastError}`
    };
  }



  /**
   * Validate extracted data
   */
  validateExtractedData(data: BankMonthly[]): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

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
}

// Export a default instance
export const aiService = new AIService();
