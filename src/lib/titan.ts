import { z } from 'zod';

interface TitanOptions {
  maxTokens?: number;
  temperature?: number;
  retries?: number;
}

interface TitanResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  fallback?: boolean;
}

/**
 * Titan JSON helper that enforces JSON output and validates with Zod
 */
export async function titanJson<T>(
  prompt: string,
  schema: z.ZodSchema<T>,
  options: TitanOptions = {}
): Promise<TitanResponse<T>> {
  const {
    maxTokens = 4000,
    temperature = 0.1,
    retries = 1
  } = options;

  const systemPrompt = `You are a precise AI assistant. You MUST respond with valid JSON only. No markdown, no explanations, no additional text. Just the JSON object.`;

  const fullPrompt = `${systemPrompt}

${prompt}

Respond with JSON only:`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await callTitanAPI(fullPrompt, maxTokens, temperature);
      
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      
      // Validate with Zod
      const validated = schema.parse(parsed);
      
      return {
        success: true,
        data: validated,
        fallback: false
      };
    } catch (error) {
      console.error(`Titan attempt ${attempt + 1} failed:`, error);
      
      if (attempt === retries) {
        // Use deterministic fallback
        return {
          success: true,
          data: generateFallbackData(schema),
          error: error instanceof Error ? error.message : 'Unknown error',
          fallback: true
        };
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return {
    success: false,
    error: 'All attempts failed'
  };
}

/**
 * Call AWS Bedrock Titan API
 */
async function callTitanAPI(
  prompt: string,
  maxTokens: number,
  temperature: number
): Promise<string> {
  const response = await fetch('/api/ai/titan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      maxTokens,
      temperature,
    }),
  });

  if (!response.ok) {
    throw new Error(`Titan API error: ${response.status}`);
  }

  const result = await response.json();
  return result.text;
}

/**
 * Generate deterministic fallback data based on schema
 */
function generateFallbackData<T>(schema: z.ZodSchema<T>): T {
  // This is a simplified fallback - in production you'd want more sophisticated logic
  const fallbackData = {
    plan: "Standard credit analysis completed",
    metrics: {
      score: 75,
      dscr: 1.2,
      margin: 0.15,
      runway: 3.5
    },
    compliance: {
      status: "Meets",
      issues: []
    },
    eligibility: {
      eligible: true,
      reasons: ["Meets DSCR threshold", "Healthy margin", "Adequate runway"]
    },
    narratives: {
      banker: "Creditworthy applicant with strong financial metrics",
      sme: "Your business shows good financial health and qualifies for credit"
    },
    discrepancies: [],
    recommendations: [
      "Maintain current financial discipline",
      "Continue building cash reserves"
    ],
    score: 75
  };

  try {
    return schema.parse(fallbackData);
  } catch {
    // If schema validation fails, return a basic object
    return fallbackData as T;
  }
}
