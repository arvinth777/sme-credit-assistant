import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  BankMonthly, 
  GSTMonthly, 
  PLRow, 
  Metrics, 
  Flag, 
  Narrative, 
  Eligibility,
  AIAnalysis,
  Case, 
  WhatIfParams,
  Step,
  StepStatus
} from './types';
import { calculateMetrics, generateFlags, generateNarrative, generateSampleData } from './scoring';
import { checkEligibility } from './eligibility';

interface AppState {
  // Current case data
  bankData: BankMonthly[];
  gstData: GSTMonthly[];
  plData: PLRow[];
  
  // Computed results
  metrics: Metrics | null;
  flags: Flag[];
  narrative: Narrative | null;
  eligibility: Eligibility | null;
  aiAnalysis: AIAnalysis | null;
  
  // UI state
  currentStep: Step;
  stepStatus: StepStatus[];
  isLoading: boolean;
  sampleType: 'pass' | 'fail';
  
  // What-if simulation
  whatIfParams: WhatIfParams;
  isWhatIfMode: boolean;
  
  // Case history
  cases: Case[];
  currentCaseId: string | null;
  
  // Actions
  setBankData: (data: BankMonthly[]) => void;
  setGSTData: (data: GSTMonthly[]) => void;
  setPLData: (data: PLRow[]) => void;
  
  setCurrentStep: (step: Step) => void;
  setStepStatus: (step: Step, completed: boolean, active: boolean) => void;
  setLoading: (loading: boolean) => void;
  setSampleType: (type: 'pass' | 'fail') => void;
  
  setWhatIfParams: (params: WhatIfParams) => void;
  setWhatIfMode: (mode: boolean) => void;
  
  loadSampleData: (type: 'pass' | 'fail') => void;
  processData: () => void;
  saveCase: (name: string) => void;
  loadCase: (caseId: string) => void;
  deleteCase: (caseId: string) => void;
  resetCase: () => void;
}

const initialStepStatus: StepStatus[] = [
  { step: 'upload', completed: false, active: true },
  { step: 'extract', completed: false, active: false },
  { step: 'score', completed: false, active: false },
  { step: 'explain', completed: false, active: false },
  { step: 'report', completed: false, active: false },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      bankData: [],
      gstData: [],
      plData: [],
      metrics: null,
      flags: [],
      narrative: null,
      eligibility: null,
      aiAnalysis: null,
      currentStep: 'upload',
      stepStatus: initialStepStatus,
      isLoading: false,
      sampleType: 'pass',
      whatIfParams: { revenueChange: 0, emiChange: 0 },
      isWhatIfMode: false,
      cases: [],
      currentCaseId: null,

      // Actions
      setBankData: (data) => set({ bankData: data }),
      setGSTData: (data) => set({ gstData: data }),
      setPLData: (data) => set({ plData: data }),

      setCurrentStep: (step) => {
        set({ currentStep: step });
        const { stepStatus } = get();
        const updatedStatus = stepStatus.map(s => ({
          ...s,
          active: s.step === step,
          completed: s.step === step ? s.completed : stepStatus.find(prev => prev.step === step)?.completed || false,
        }));
        set({ stepStatus: updatedStatus });
      },

      setStepStatus: (step, completed, active) => {
        const { stepStatus } = get();
        const updatedStatus = stepStatus.map(s => 
          s.step === step ? { ...s, completed, active } : s
        );
        set({ stepStatus: updatedStatus });
      },

      setLoading: (loading) => set({ isLoading: loading }),
      setSampleType: (type) => set({ sampleType: type }),

      setWhatIfParams: (params) => {
        set({ whatIfParams: params });
        // Recalculate metrics with new what-if params
        const { bankData, gstData, plData } = get();
        if (plData.length > 0) {
          const metrics = calculateMetrics(bankData, gstData, plData, params);
          const flags = generateFlags(metrics);
          const narrative = generateNarrative(metrics, flags, 'banker');
          set({ metrics, flags, narrative });
        }
      },

      setWhatIfMode: (mode) => set({ isWhatIfMode: mode }),

      loadSampleData: (type) => {
        set({ isLoading: true });
        
        const sampleData = generateSampleData(type);
        
        setTimeout(() => {
          set({
            bankData: sampleData.bankData,
            gstData: sampleData.gstData,
            plData: sampleData.plData,
            sampleType: type,
            isLoading: false,
          });
          
          // Auto-process the sample data
          get().processData();
        }, 500);
      },

      processData: () => {
        const { bankData, gstData, plData, whatIfParams } = get();
        
        if (plData.length === 0) return;

        set({ isLoading: true });

        setTimeout(async () => {
          const metrics = calculateMetrics(bankData, gstData, plData, whatIfParams);
          const flags = generateFlags(metrics);
          const narrative = generateNarrative(metrics, flags, 'banker');
          const eligibility = checkEligibility(metrics);

          // Call AI analysis
          let aiAnalysis = null;
          try {
            const response = await fetch('/api/ai/agent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ intake: {}, metrics, flags }),
            });
            
            if (response.ok) {
              const result = await response.json();
              aiAnalysis = result.data;
            }
          } catch (error) {
            console.error('AI analysis failed:', error);
          }

          set({
            metrics,
            flags,
            narrative,
            eligibility,
            aiAnalysis,
            isLoading: false,
          });

          // Update step status
          get().setStepStatus('extract', true, false);
          get().setStepStatus('score', true, false);
          get().setStepStatus('explain', true, false);
          get().setCurrentStep('explain');
        }, 1000);
      },

      saveCase: (name) => {
        const { 
          bankData, 
          gstData, 
          plData, 
          metrics, 
          flags, 
          narrative,
          cases 
        } = get();

        if (!metrics || !narrative) return;

        const caseId = `case_${Date.now()}`;
        const newCase: Case = {
          id: caseId,
          name,
          date: new Date().toISOString(),
          score: metrics.score,
          flags,
          metrics,
          bankData,
          gstData,
          plData,
          narrative,
        };

        set({
          cases: [newCase, ...cases],
          currentCaseId: caseId,
        });
      },

      loadCase: (caseId) => {
        const { cases } = get();
        const targetCase = cases.find(c => c.id === caseId);
        
        if (targetCase) {
          set({
            bankData: targetCase.bankData,
            gstData: targetCase.gstData,
            plData: targetCase.plData,
            metrics: targetCase.metrics,
            flags: targetCase.flags,
            narrative: targetCase.narrative,
            currentCaseId: caseId,
            currentStep: 'explain',
          });

          // Update step status
          get().setStepStatus('upload', true, false);
          get().setStepStatus('extract', true, false);
          get().setStepStatus('score', true, false);
          get().setStepStatus('explain', true, true);
        }
      },

      deleteCase: (caseId) => {
        const { cases } = get();
        const updatedCases = cases.filter(c => c.id !== caseId);
        set({ cases: updatedCases });
      },

      resetCase: () => {
        set({
          bankData: [],
          gstData: [],
          plData: [],
          metrics: null,
          flags: [],
          narrative: null,
          currentStep: 'upload',
          stepStatus: initialStepStatus,
          currentCaseId: null,
          whatIfParams: { revenueChange: 0, emiChange: 0 },
          isWhatIfMode: false,
        });
      },
    }),
    {
      name: 'sme-credit-assistant',
      partialize: (state) => ({
        cases: state.cases,
        sampleType: state.sampleType,
      }),
    }
  )
);
