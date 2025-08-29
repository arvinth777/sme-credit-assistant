// AI Service Configuration
export const AI_CONFIG = {
  // Backend Configuration
  BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001',
  
  // Processing Configuration
  MAX_RETRIES: 3,
  
  // File Configuration
  MAX_PDF_SIZE: 20 * 1024 * 1024, // 20MB
  MAX_CSV_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_XLSX_SIZE: 10 * 1024 * 1024, // 10MB
  
  // Supported file types
  SUPPORTED_BANK_FORMATS: ['.csv', '.pdf'],
  SUPPORTED_GST_FORMATS: ['.xlsx'],
  SUPPORTED_PL_FORMATS: ['.xlsx'],
};

// Environment check
export const isAIConfigured = () => {
  return !!AI_CONFIG.BACKEND_URL;
};

// Feature flags
export const FEATURES = {
  PDF_PROCESSING: true,
  AI_ENHANCED_EXTRACTION: true,
  CONFIDENCE_SCORING: true,
  DATA_VALIDATION: true,
};

// Default prompts for different document types
export const PROMPTS = {
  BANK_STATEMENT: `Please analyze this bank statement PDF and extract the following information:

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

Please ensure:
- All amounts are in numbers (no currency symbols)
- Dates are in the specified format
- The data is accurate and complete
- If any field is missing or unclear, use 0 as default value`,

  GST_RETURN: `Please analyze this GST return document and extract the following information:

1. Extract monthly GST data:
   - Month (YYYY-MM format)
   - Outward taxable supply value
   - Input tax credit (ITC)
   - Tax payable

2. Return the data in this exact JSON format:
[
  {
    "month": "2024-01",
    "outward_taxable": 1500000,
    "itc": 150000,
    "tax_payable": 120000
  }
]`,

  PL_STATEMENT: `Please analyze this P&L statement and extract the following information:

1. Extract monthly P&L data:
   - Month (YYYY-MM format)
   - Revenue
   - Operating expenses
   - Interest expense
   - EMI total
   - Cash on hand

2. Return the data in this exact JSON format:
[
  {
    "month": "2024-01",
    "revenue": 1500000,
    "operating_expenses": 1200000,
    "interest_expense": 50000,
    "emi_total": 100000,
    "cash_on_hand": 500000
  }
]`,
};
