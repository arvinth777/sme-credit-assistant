import { z } from 'zod';

// Bank data schemas
export const BankMonthlySchema = z.object({
  month: z.string(),
  inflows: z.number(),
  outflows: z.number(),
  closing_balance: z.number().optional(),
});

export const BankRowSchema = z.object({
  date: z.string(),
  description: z.string(),
  debit: z.number(),
  credit: z.number(),
  balance: z.number(),
});

// GST data schemas
export const GSTMonthlySchema = z.object({
  month: z.string(),
  outward_taxable: z.number(),
  itc: z.number().optional(),
  tax_payable: z.number().optional(),
});

export const GSTRowSchema = z.object({
  month: z.string(),
  outward_taxable: z.number(),
  itc: z.number(),
  tax_payable: z.number(),
});

// P&L data schemas
export const PLRowSchema = z.object({
  month: z.string(),
  revenue: z.number(),
  operating_expenses: z.number(),
  interest_expense: z.number(),
  emi_total: z.number(),
  cash_on_hand: z.number(),
});

// Metrics and scoring
export const MetricsSchema = z.object({
  margin: z.number(),
  dscr: z.number(),
  icr: z.number(),
  runway: z.number(),
  discrepancy: z.number().optional(),
  safeBorrowing: z.number(),
  expenseVolatility: z.number(),
  score: z.number(),
});

// Eligibility and compliance
export const EligibilitySchema = z.object({
  eligible: z.boolean(),
  reasons: z.array(z.string()),
});

export const ComplianceSchema = z.object({
  status: z.enum(['Meets', 'Borderline', 'Fails']),
  issues: z.array(z.string()),
});

// AI Analysis schemas
export const AIAnalysisSchema = z.object({
  plan: z.string(),
  metrics: z.object({
    score: z.number(),
    dscr: z.number(),
    margin: z.number(),
    runway: z.number(),
  }),
  compliance: ComplianceSchema,
  eligibility: EligibilitySchema,
  narratives: z.object({
    banker: z.string(),
    sme: z.string(),
  }),
  discrepancies: z.array(z.string()),
  recommendations: z.array(z.string()),
  score: z.number(),
});

export const FlagSchema = z.object({
  level: z.enum(['green', 'yellow', 'red']),
  message: z.string(),
});

export const NarrativeSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()),
  risks: z.array(z.string()),
  watchouts: z.array(z.string()),
});

// Case and history
export const CaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  date: z.string(),
  score: z.number(),
  flags: z.array(FlagSchema),
  metrics: MetricsSchema,
  bankData: z.array(BankMonthlySchema),
  gstData: z.array(GSTMonthlySchema),
  plData: z.array(PLRowSchema),
  narrative: NarrativeSchema,
});

export const WhatIfParamsSchema = z.object({
  revenueChange: z.number(),
  emiChange: z.number(),
});

// Type exports
export type BankMonthly = z.infer<typeof BankMonthlySchema>;
export type BankRow = z.infer<typeof BankRowSchema>;
export type GSTMonthly = z.infer<typeof GSTMonthlySchema>;
export type GSTRow = z.infer<typeof GSTRowSchema>;
export type PLRow = z.infer<typeof PLRowSchema>;
export type Metrics = z.infer<typeof MetricsSchema>;
export type Flag = z.infer<typeof FlagSchema>;
export type Narrative = z.infer<typeof NarrativeSchema>;
export type Eligibility = z.infer<typeof EligibilitySchema>;
export type Compliance = z.infer<typeof ComplianceSchema>;
export type AIAnalysis = z.infer<typeof AIAnalysisSchema>;
export type Case = z.infer<typeof CaseSchema>;
export type WhatIfParams = z.infer<typeof WhatIfParamsSchema>;

// File upload types
export interface FileUpload {
  file: File;
  type: 'bank' | 'gst' | 'pl';
  data?: unknown;
}

export interface ColumnMapping {
  date: string;
  description: string;
  debit: string;
  credit: string;
  balance: string;
}

// Step tracking
export type Step = 'upload' | 'extract' | 'score' | 'explain' | 'report';

export interface StepStatus {
  step: Step;
  completed: boolean;
  active: boolean;
}
