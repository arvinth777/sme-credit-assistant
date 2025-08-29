import { Metrics, Eligibility } from './types';

interface LoanPolicy {
  dscrMin: number;
  marginWarn: number;
  runwayMin: number;
}

const DEFAULT_POLICY: LoanPolicy = {
  dscrMin: 1.0,
  marginWarn: 0.12,
  runwayMin: 1.0,
};

/**
 * Check loan eligibility based on metrics and policy
 */
export function checkEligibility(
  metrics: Metrics,
  policy: LoanPolicy = DEFAULT_POLICY
): Eligibility {
  const reasons: string[] = [];
  const failures: string[] = [];

  // Check DSCR
  if (metrics.dscr >= policy.dscrMin) {
    reasons.push(`Meets DSCR threshold (${metrics.dscr.toFixed(2)} ≥ ${policy.dscrMin})`);
  } else {
    failures.push(`DSCR below minimum (${metrics.dscr.toFixed(2)} < ${policy.dscrMin})`);
  }

  // Check Margin
  if (metrics.margin >= policy.marginWarn) {
    reasons.push(`Healthy margin (${(metrics.margin * 100).toFixed(1)}% ≥ ${(policy.marginWarn * 100).toFixed(1)}%)`);
  } else {
    failures.push(`Low margin (${(metrics.margin * 100).toFixed(1)}% < ${(policy.marginWarn * 100).toFixed(1)}%)`);
  }

  // Check Runway
  if (metrics.runway >= policy.runwayMin) {
    reasons.push(`Adequate runway (${metrics.runway.toFixed(1)} months ≥ ${policy.runwayMin} month)`);
  } else {
    failures.push(`Insufficient runway (${metrics.runway.toFixed(1)} months < ${policy.runwayMin} month)`);
  }

  const eligible = failures.length === 0;

  return {
    eligible,
    reasons: eligible ? reasons : failures,
  };
}

/**
 * Get eligibility status for display
 */
export function getEligibilityStatus(eligibility: Eligibility): {
  status: 'eligible' | 'ineligible';
  color: string;
  icon: string;
  message: string;
} {
  if (eligibility.eligible) {
    return {
      status: 'eligible',
      color: 'text-green-400 bg-green-400/10 border-green-400/20',
      icon: '✅',
      message: 'Eligible for Loan',
    };
  } else {
    return {
      status: 'ineligible',
      color: 'text-red-400 bg-red-400/10 border-red-400/20',
      icon: '❌',
      message: 'Not Eligible',
    };
  }
}

/**
 * Get compliance status based on metrics
 */
export function getComplianceStatus(metrics: Metrics): {
  status: 'Meets' | 'Borderline' | 'Fails';
  issues: string[];
} {
  const issues: string[] = [];

  // DSCR compliance
  if (metrics.dscr < 1.0) {
    issues.push('DSCR below 1.0 threshold');
  } else if (metrics.dscr < 1.2) {
    issues.push('DSCR below recommended 1.2 threshold');
  }

  // Margin compliance
  if (metrics.margin < 0.08) {
    issues.push('Margin below 8% threshold');
  } else if (metrics.margin < 0.12) {
    issues.push('Margin below recommended 12% threshold');
  }

  // Runway compliance
  if (metrics.runway < 1.0) {
    issues.push('Cash runway below 1 month');
  } else if (metrics.runway < 3.0) {
    issues.push('Cash runway below recommended 3 months');
  }

  // Determine status
  if (issues.length === 0) {
    return { status: 'Meets', issues: [] };
  } else if (metrics.dscr >= 1.0 && metrics.margin >= 0.08 && metrics.runway >= 1.0) {
    return { status: 'Borderline', issues };
  } else {
    return { status: 'Fails', issues };
  }
}
