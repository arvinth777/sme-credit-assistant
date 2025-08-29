import { Metrics, Flag, Narrative, BankMonthly, GSTMonthly, PLRow, WhatIfParams } from './types';

/**
 * Calculate expense volatility for last 6 months
 */
function calculateExpenseVolatility(plData: PLRow[]): number {
  if (plData.length < 2) return 0;

  const recentData = plData.slice(-6); // Last 6 months
  const expenses = recentData.map(d => d.operating_expenses);
  const revenues = recentData.map(d => d.revenue);

  // const avgExpense = expenses.reduce((sum, exp) => sum + exp, 0) / expenses.length;
  const avgRevenue = revenues.reduce((sum, rev) => sum + rev, 0) / revenues.length;

  if (avgRevenue === 0) return 0;

  // Calculate coefficient of variation for expenses relative to revenue
  const expenseToRevenueRatios = expenses.map((exp, i) => exp / revenues[i]);
  const avgRatio = expenseToRevenueRatios.reduce((sum, ratio) => sum + ratio, 0) / expenseToRevenueRatios.length;
  
  const variance = expenseToRevenueRatios.reduce((sum, ratio) => sum + Math.pow(ratio - avgRatio, 2), 0) / expenseToRevenueRatios.length;
  const stdDev = Math.sqrt(variance);

  return avgRatio > 0 ? stdDev / avgRatio : 0;
}

// Calculate metrics from the latest month data
export function calculateMetrics(
  bankData: BankMonthly[],
  gstData: GSTMonthly[],
  plData: PLRow[],
  whatIf?: WhatIfParams
): Metrics {
  if (plData.length === 0) {
    return {
      margin: 0,
      dscr: 0,
      icr: 0,
      runway: 0,
      safeBorrowing: 0,
      expenseVolatility: 0,
      score: 0,
    };
  }

  const latest = plData[plData.length - 1];
  
  // Apply what-if adjustments
  let revenue = latest.revenue;
  let emi = latest.emi_total;
  
  if (whatIf) {
    revenue *= (1 + whatIf.revenueChange / 100);
    emi *= (1 + whatIf.emiChange / 100);
  }

  const opex = latest.operating_expenses;
  const interest = latest.interest_expense;
  const cash = latest.cash_on_hand;

  // Calculate ratios
  const margin = revenue > 0 ? (revenue - opex) / revenue : 0;
  const dscr = emi > 0 ? (revenue - opex - interest) / emi : 0;
  const icr = interest > 0 ? (revenue - opex) / interest : 0;
  const runway = opex > 0 ? cash / opex : 0;

  // Calculate discrepancy between bank inflows and GST outward
  let discrepancy = 0;
  if (bankData.length > 0 && gstData.length > 0) {
    const latestBank = bankData[bankData.length - 1];
    const latestGST = gstData[gstData.length - 1];
    const maxValue = Math.max(latestBank.inflows, latestGST.outward_taxable);
    if (maxValue > 0) {
      discrepancy = Math.abs(latestBank.inflows - latestGST.outward_taxable) / maxValue;
    }
  }

  // Calculate score (0-100)
  const marginScore = Math.min(margin * 100, 100) * 0.4;
  const dscrScore = Math.min(dscr * 50, 100) * 0.4; // Cap at 2.0 DSCR = 100 points
  const icrScore = Math.min(icr * 33.33, 100) * 0.2; // Cap at 3.0 ICR = 100 points
  
  const score = Math.round(marginScore + dscrScore + icrScore);

  // Calculate safe borrowing limit (target DSCR = 1.5)
  const safeBorrowing = emi > 0 ? (revenue - opex - interest) / 1.5 - emi : 0;

  // Calculate expense volatility (last 6 months opex vs revenue mean)
  const expenseVolatility = calculateExpenseVolatility(plData);

  return {
    margin: Math.round(margin * 100) / 100,
    dscr: Math.round(dscr * 100) / 100,
    icr: Math.round(icr * 100) / 100,
    runway: Math.round(runway * 100) / 100,
    discrepancy: Math.round(discrepancy * 100) / 100,
    safeBorrowing: Math.round(safeBorrowing),
    expenseVolatility: Math.round(expenseVolatility * 100) / 100,
    score: Math.max(0, Math.min(100, score)),
  };
}

// Generate flags based on metrics
export function generateFlags(metrics: Metrics): Flag[] {
  const flags: Flag[] = [];

  // DSCR flags
  if (metrics.dscr < 1.0) {
    flags.push({
      level: 'red',
      message: `DSCR ${metrics.dscr} below minimum 1.0`,
    });
  } else if (metrics.dscr < 1.5) {
    flags.push({
      level: 'yellow',
      message: `DSCR ${metrics.dscr} below comfortable 1.5`,
    });
  } else {
    flags.push({
      level: 'green',
      message: `Healthy DSCR ${metrics.dscr}`,
    });
  }

  // Discrepancy flags
  if (metrics.discrepancy !== undefined) {
    if (metrics.discrepancy > 0.2) {
      flags.push({
        level: 'red',
        message: `GST vs Bank differ by ${Math.round(metrics.discrepancy * 100)}%`,
      });
    } else if (metrics.discrepancy > 0.1) {
      flags.push({
        level: 'yellow',
        message: `GST vs Bank differ by ${Math.round(metrics.discrepancy * 100)}%`,
      });
    } else {
      flags.push({
        level: 'green',
        message: 'GST vs Bank alignment OK',
      });
    }
  }

  // Margin flags
  if (metrics.margin < 0.1) {
    flags.push({
      level: 'red',
      message: `Low margin ${Math.round(metrics.margin * 100)}%`,
    });
  } else if (metrics.margin < 0.2) {
    flags.push({
      level: 'yellow',
      message: `Moderate margin ${Math.round(metrics.margin * 100)}%`,
    });
  } else {
    flags.push({
      level: 'green',
      message: `Strong margin ${Math.round(metrics.margin * 100)}%`,
    });
  }

  // Runway flags
  if (metrics.runway < 1) {
    flags.push({
      level: 'red',
      message: `Cash buffer covers ${metrics.runway.toFixed(1)} months`,
    });
  } else if (metrics.runway < 3) {
    flags.push({
      level: 'yellow',
      message: `Cash buffer covers ${metrics.runway.toFixed(1)} months`,
    });
  } else {
    flags.push({
      level: 'green',
      message: `Strong cash buffer ${metrics.runway.toFixed(1)} months`,
    });
  }

  return flags;
}

// Generate deterministic narratives
export function generateNarrative(metrics: Metrics, flags: Flag[], mode: 'banker' | 'sme'): Narrative {
  const redFlags = flags.filter(f => f.level === 'red');
  const yellowFlags = flags.filter(f => f.level === 'yellow');
  const greenFlags = flags.filter(f => f.level === 'green');
  
  if (mode === 'banker') {
    return generateBankerNarrative(metrics, redFlags, yellowFlags, greenFlags);
  } else {
    return generateSMENarrative(metrics, redFlags, yellowFlags, greenFlags);
  }
}

function generateBankerNarrative(
  metrics: Metrics,
  redFlags: Flag[],
  yellowFlags: Flag[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  greenFlags: Flag[]
): Narrative {
  const summary = `Credit Score: ${metrics.score}/100. ${redFlags.length > 0 ? 'High risk profile with multiple red flags.' : yellowFlags.length > 0 ? 'Moderate risk with some concerns.' : 'Low risk profile with strong fundamentals.'}`;

  const strengths: string[] = [];
  const risks: string[] = [];
  const watchouts: string[] = [];

  // Strengths
  if (metrics.dscr >= 1.5) strengths.push(`Strong DSCR of ${metrics.dscr} indicates robust debt servicing capacity`);
  if (metrics.margin >= 0.2) strengths.push(`Healthy operating margin of ${Math.round(metrics.margin * 100)}%`);
  if (metrics.runway >= 3) strengths.push(`Adequate cash runway of ${metrics.runway.toFixed(1)} months`);
  if (metrics.icr >= 2) strengths.push(`Interest coverage ratio of ${metrics.icr} shows comfortable interest payment capacity`);

  // Risks
  if (metrics.dscr < 1.0) risks.push(`DSCR below 1.0 (${metrics.dscr}) indicates insufficient cash flow for debt service`);
  if (metrics.margin < 0.1) risks.push(`Low operating margin of ${Math.round(metrics.margin * 100)}% suggests pricing pressure or cost inefficiency`);
  if (metrics.runway < 1) risks.push(`Critical cash runway of ${metrics.runway.toFixed(1)} months poses immediate liquidity risk`);
  if (metrics.discrepancy && metrics.discrepancy > 0.2) risks.push(`Significant discrepancy (${Math.round(metrics.discrepancy * 100)}%) between bank and GST data raises compliance concerns`);

  // Watchouts
  if (metrics.dscr >= 1.0 && metrics.dscr < 1.5) watchouts.push(`Monitor DSCR trend - current ${metrics.dscr} is adequate but not comfortable`);
  if (metrics.runway >= 1 && metrics.runway < 3) watchouts.push(`Cash buffer of ${metrics.runway.toFixed(1)} months requires careful monitoring`);
  if (metrics.discrepancy && metrics.discrepancy > 0.1 && metrics.discrepancy <= 0.2) watchouts.push(`Moderate data discrepancy (${Math.round(metrics.discrepancy * 100)}%) - verify GST compliance`);
  if (metrics.icr < 2) watchouts.push(`Interest coverage ratio of ${metrics.icr} suggests sensitivity to interest rate increases`);

  return { summary, strengths, risks, watchouts };
}

function generateSMENarrative(
  metrics: Metrics,
  redFlags: Flag[],
  yellowFlags: Flag[],
  greenFlags: Flag[]
): Narrative {
  let summary = '';
  if (metrics.score >= 80) {
    summary = 'Excellent credit health! Your business shows strong fundamentals and can comfortably service debt.';
  } else if (metrics.score >= 60) {
    summary = 'Good credit profile with some areas for improvement. Your business can service debt but should monitor cash flow.';
  } else if (metrics.score >= 40) {
    summary = 'Moderate risk profile. Focus on improving cash flow and reducing expenses to strengthen your position.';
  } else {
    summary = 'High risk profile. Immediate attention needed on cash flow management and debt restructuring.';
  }

  const strengths: string[] = [];
  const risks: string[] = [];
  const watchouts: string[] = [];

  // Strengths
  if (metrics.dscr >= 1.5) strengths.push('You can safely service your EMIs with room for unexpected expenses');
  if (metrics.margin >= 0.2) strengths.push('Your business has healthy profit margins');
  if (metrics.runway >= 3) strengths.push('You have a comfortable cash buffer for emergencies');
  if (greenFlags.length > 2) strengths.push('Most financial indicators are in the green zone');

  // Risks
  if (metrics.dscr < 1.0) risks.push('Your cash flow may not be sufficient to cover all EMIs');
  if (metrics.margin < 0.1) risks.push('Low profit margins may impact your ability to grow');
  if (metrics.runway < 1) risks.push('Critical cash shortage - consider reducing expenses or seeking additional funding');
  if (redFlags.length > 0) risks.push('Multiple red flags indicate areas requiring immediate attention');

  // Watchouts
  if (metrics.dscr >= 1.0 && metrics.dscr < 1.5) watchouts.push('Monitor your monthly cash flow closely');
  if (metrics.runway >= 1 && metrics.runway < 3) watchouts.push('Build up your cash reserves for better financial security');
  if (yellowFlags.length > 0) watchouts.push('Address yellow flags before they become red flags');
  if (metrics.icr < 2) watchouts.push('Consider the impact of rising interest rates on your business');

  return { summary, strengths, risks, watchouts };
}

// Sample data generators
export function generateSampleData(type: 'pass' | 'fail') {
  if (type === 'pass') {
    return {
      bankData: generateSampleBankData('pass'),
      gstData: generateSampleGSTData('pass'),
      plData: generateSamplePLData('pass'),
    };
  } else {
    return {
      bankData: generateSampleBankData('fail'),
      gstData: generateSampleGSTData('fail'),
      plData: generateSamplePLData('fail'),
    };
  }
}

function generateSampleBankData(type: 'pass' | 'fail'): BankMonthly[] {
  const baseInflows = type === 'pass' ? 1500000 : 800000;
  const baseOutflows = type === 'pass' ? 1200000 : 950000;
  
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(2024, 5 - i, 1).toISOString().slice(0, 7);
    const variation = 0.1 + Math.random() * 0.2; // 10-30% variation
    return {
      month,
      inflows: Math.round(baseInflows * variation),
      outflows: Math.round(baseOutflows * variation),
      closing_balance: Math.round((baseInflows - baseOutflows) * variation * 2),
    };
  }).reverse();
}

function generateSampleGSTData(type: 'pass' | 'fail'): GSTMonthly[] {
  const baseOutward = type === 'pass' ? 1400000 : 750000;
  
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(2024, 5 - i, 1).toISOString().slice(0, 7);
    const variation = 0.1 + Math.random() * 0.2;
    const outward = Math.round(baseOutward * variation);
    return {
      month,
      outward_taxable: outward,
      itc: Math.round(outward * 0.15),
      tax_payable: Math.round(outward * 0.05),
    };
  }).reverse();
}

function generateSamplePLData(type: 'pass' | 'fail'): PLRow[] {
  const baseRevenue = type === 'pass' ? 1500000 : 800000;
  const baseOpex = type === 'pass' ? 900000 : 700000;
  const baseEMI = type === 'pass' ? 200000 : 300000;
  
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(2024, 5 - i, 1).toISOString().slice(0, 7);
    const variation = 0.1 + Math.random() * 0.2;
    const revenue = Math.round(baseRevenue * variation);
    const opex = Math.round(baseOpex * variation);
    const emi = Math.round(baseEMI * variation);
    
    return {
      month,
      revenue,
      operating_expenses: opex,
      interest_expense: Math.round(emi * 0.15),
      emi_total: emi,
      cash_on_hand: Math.round((revenue - opex) * 0.3),
    };
  }).reverse();
}
