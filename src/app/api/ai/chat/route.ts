import { NextRequest, NextResponse } from 'next/server';
import { titanJson } from '@/lib/titan';
import { z } from 'zod';

const ChatResponseSchema = z.object({
  answer: z.string(),
  confidence: z.number().min(0).max(1),
  sources: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const { question, context } = await request.json();

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const prompt = `You are a credit analysis assistant. Answer the following question based ONLY on the provided financial context. If the information is not available in the context, say so.

Context:
${JSON.stringify(context, null, 2)}

Question: ${question}

Provide a clear, concise answer grounded in the financial data. If asked about loan eligibility, provide the specific eligibility result and reasons.`;

    const result = await titanJson(prompt, ChatResponseSchema, {
      maxTokens: 2000,
      temperature: 0.1,
    });

    if (result.success && result.data) {
      return NextResponse.json({
        success: true,
        data: result.data,
        fallback: result.fallback,
      });
    } else {
      // Fallback response
      const fallbackAnswer = generateFallbackAnswer(question, context);
      return NextResponse.json({
        success: true,
        data: {
          answer: fallbackAnswer,
          confidence: 0.7,
          sources: ['Financial analysis data'],
        },
        fallback: true,
      });
    }

  } catch (error) {
    console.error('AI Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process question' },
      { status: 500 }
    );
  }
}

function generateFallbackAnswer(question: string, context: Record<string, unknown>): string {
  const lowerQuestion = question.toLowerCase();
  
  if (lowerQuestion.includes('eligible') || lowerQuestion.includes('qualify')) {
    const eligibility = context?.eligibility as { eligible: boolean; reasons: string[] } | undefined;
    if (eligibility) {
      return eligibility.eligible 
        ? `Yes, you are eligible for a loan. ${eligibility.reasons.join(', ')}`
        : `No, you are not eligible for a loan. ${eligibility.reasons.join(', ')}`;
    }
    return "Eligibility information is not available in the current analysis.";
  }
  
  if (lowerQuestion.includes('dscr') || lowerQuestion.includes('debt service')) {
    const dscr = (context?.metrics as { dscr?: number })?.dscr;
    if (dscr !== undefined) {
      return `Your DSCR (Debt Service Coverage Ratio) is ${dscr}. This measures your ability to cover debt payments with available cash flow.`;
    }
    return "DSCR information is not available in the current analysis.";
  }
  
  if (lowerQuestion.includes('margin') || lowerQuestion.includes('profit')) {
    const margin = (context?.metrics as { margin?: number })?.margin;
    if (margin !== undefined) {
      return `Your profit margin is ${(margin * 100).toFixed(1)}%. This represents the percentage of revenue that remains as profit after expenses.`;
    }
    return "Margin information is not available in the current analysis.";
  }
  
  if (lowerQuestion.includes('runway') || lowerQuestion.includes('cash')) {
    const runway = (context?.metrics as { runway?: number })?.runway;
    if (runway !== undefined) {
      return `Your cash runway is ${runway} months. This indicates how long your current cash reserves can cover operating expenses.`;
    }
    return "Runway information is not available in the current analysis.";
  }
  
  return "I can help you with questions about your financial analysis, including eligibility, DSCR, margins, and cash runway. Please ask a specific question about these metrics.";
}
