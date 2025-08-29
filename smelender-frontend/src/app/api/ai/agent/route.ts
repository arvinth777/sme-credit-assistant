import { NextRequest, NextResponse } from 'next/server';
import { titanJson } from '@/lib/titan';
import { AIAnalysisSchema, Metrics, Flag, Eligibility } from '@/lib/types';
import { checkEligibility, getComplianceStatus } from '@/lib/eligibility';

export async function POST(request: NextRequest) {
  try {
    const { metrics, flags } = await request.json();

    if (!metrics) {
      return NextResponse.json(
        { error: 'Metrics are required' },
        { status: 400 }
      );
    }

    // Check eligibility and compliance
    const eligibility = checkEligibility(metrics);
    const compliance = getComplianceStatus(metrics);

    const prompt = `You are a credit analyst. Analyze the following financial metrics and generate a comprehensive credit analysis.

Financial Metrics:
- DSCR: ${metrics.dscr}
- Margin: ${(metrics.margin * 100).toFixed(1)}%
- ICR: ${metrics.icr}
- Runway: ${metrics.runway} months
- Safe Borrowing: ₹${metrics.safeBorrowing?.toLocaleString() || 'N/A'}
- Expense Volatility: ${metrics.expenseVolatility}
- Score: ${metrics.score}/100

Flags: ${flags?.map((f: { level: string; message: string }) => `${f.level}: ${f.message}`).join(', ') || 'None'}

Eligibility: ${eligibility.eligible ? 'Eligible' : 'Not Eligible'}
Compliance: ${compliance.status}

Generate a comprehensive analysis with the following structure:
1. Plan: Brief analysis summary
2. Metrics: Key financial ratios
3. Compliance: Status and issues
4. Eligibility: Result and reasons
5. Narratives: Separate banker and SME versions
6. Discrepancies: Any data inconsistencies
7. Recommendations: Action items
8. Score: Overall credit score

Respond with JSON only.`;

    const result = await titanJson(prompt, AIAnalysisSchema, {
      maxTokens: 4000,
      temperature: 0.1,
    });

    if (result.success && result.data) {
      return NextResponse.json({
        success: true,
        data: result.data,
        fallback: result.fallback,
      });
    } else {
      // Fallback to deterministic analysis
      const fallbackAnalysis = generateFallbackAnalysis(metrics, flags, eligibility, compliance);
      return NextResponse.json({
        success: true,
        data: fallbackAnalysis,
        fallback: true,
      });
    }

  } catch (error) {
    console.error('AI Agent error:', error);
    return NextResponse.json(
      { error: 'Failed to process analysis' },
      { status: 500 }
    );
  }
}

function generateFallbackAnalysis(metrics: Metrics, flags: Flag[], eligibility: Eligibility, compliance: { status: string; issues: string[] }) {
  const isEligible = eligibility.eligible;
  const score = metrics.score;

  return {
    plan: "Standard credit analysis completed using financial metrics and risk assessment",
    metrics: {
      score: score,
      dscr: metrics.dscr,
      margin: metrics.margin,
      runway: metrics.runway,
    },
    compliance: {
      status: compliance.status,
      issues: compliance.issues,
    },
    eligibility: {
      eligible: isEligible,
      reasons: eligibility.reasons,
    },
    narratives: {
      banker: isEligible 
        ? `Creditworthy applicant with DSCR of ${metrics.dscr}, margin of ${(metrics.margin * 100).toFixed(1)}%, and ${metrics.runway} months runway. Meets standard lending criteria.`
        : `Applicant does not meet lending criteria. DSCR of ${metrics.dscr} below threshold, margin concerns at ${(metrics.margin * 100).toFixed(1)}%, and limited runway of ${metrics.runway} months.`,
      sme: isEligible
        ? `Your business shows good financial health with strong debt coverage and healthy margins. You qualify for credit facilities.`
        : `Your business needs to improve financial metrics before qualifying for credit. Focus on increasing revenue, reducing expenses, or building cash reserves.`,
    },
    discrepancies: flags?.filter((f: Flag) => f.level === 'red').map((f: Flag) => f.message) || [],
    recommendations: isEligible
      ? [
          "Maintain current financial discipline",
          "Continue building cash reserves",
          "Monitor expense ratios",
        ]
      : [
          "Increase revenue or reduce expenses to improve DSCR",
          "Build cash reserves to extend runway",
          "Review and optimize operating costs",
        ],
    score: score,
  };
}
