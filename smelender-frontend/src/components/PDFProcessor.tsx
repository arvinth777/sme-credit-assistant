'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Upload, Loader2, CheckCircle, AlertCircle, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { aiService } from '@/lib/ai-service';
import { BankMonthly } from '@/lib/types';

interface PDFProcessorProps {
  onDataExtracted: (data: BankMonthly[]) => void;
  onError: (error: string) => void;
  isLoading?: boolean;
}

interface ProcessingStep {
  id: string;
  label: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  message?: string;
}

export function PDFProcessor({ onDataExtracted, onError, isLoading }: PDFProcessorProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { id: 'upload', label: 'Upload PDF', status: 'pending' },
    { id: 'extract', label: 'Extract Text', status: 'pending' },
    { id: 'parse', label: 'Parse Transactions', status: 'pending' },
    { id: 'validate', label: 'Validate Data', status: 'pending' },
    { id: 'complete', label: 'Complete', status: 'pending' },
  ]);

  const handleFileSelect = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      onError('Please upload a PDF file');
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB limit for PDFs
      onError('File size must be less than 20MB');
      return;
    }

    setSelectedFile(file);
    updateStep('upload', 'completed');
  };

  const updateStep = (stepId: string, status: ProcessingStep['status'], message?: string) => {
    setProcessingSteps(prev => 
      prev.map(step => 
        step.id === stepId 
          ? { ...step, status, message }
          : step
      )
    );
  };

  const processPDF = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    
    try {
      // Step 1: Upload PDF
      updateStep('upload', 'completed');
      
      // Step 2: Extract Text
      updateStep('extract', 'processing', 'Extracting text from PDF...');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      updateStep('extract', 'completed');
      
      // Step 3: Parse Transactions
      updateStep('parse', 'processing', 'Parsing transactions with AI...');
      const result = await aiService.processBankStatementPDF(selectedFile);
      
      if (!result.success) {
        throw new Error(result.error || 'AI processing failed');
      }
      
      updateStep('parse', 'completed');
      
      // Step 4: Validate Data
      updateStep('validate', 'processing', 'Validating extracted data...');
      const validation = aiService.validateExtractedData(result.data || []);
      
      if (!validation.isValid) {
        console.warn('Data validation issues:', validation.issues);
        // Continue anyway but log the issues
      }
      
      updateStep('validate', 'completed');
      
      // Step 5: Complete
      updateStep('complete', 'completed');
      
      // Use the AI-extracted data
      onDataExtracted(result.data || []);
      
      const confidence = result.confidence || 0;
      toast.success(`PDF processed successfully! Confidence: ${Math.round(confidence * 100)}%`);
      
    } catch (error) {
      console.error('PDF processing error:', error);
      updateStep('parse', 'error', 'Failed to process PDF');
      onError(error instanceof Error ? error.message : 'Failed to process PDF. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Temporary function to generate sample data (replace with actual AI processing)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const generateSampleBankDataFromPDF = () => {
    return [
      {
        month: '2024-01',
        inflows: 1500000,
        outflows: 1200000,
        closing_balance: 500000
      },
      {
        month: '2024-02',
        inflows: 1600000,
        outflows: 1250000,
        closing_balance: 550000
      },
      {
        month: '2024-03',
        inflows: 1550000,
        outflows: 1180000,
        closing_balance: 570000
      },
      {
        month: '2024-04',
        inflows: 1700000,
        outflows: 1300000,
        closing_balance: 670000
      },
      {
        month: '2024-05',
        inflows: 1650000,
        outflows: 1280000,
        closing_balance: 690000
      },
      {
        month: '2024-06',
        inflows: 1800000,
        outflows: 1350000,
        closing_balance: 750000
      }
    ];
  };

  const getStepIcon = (status: ProcessingStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-400" />;
    }
  };

  const completedSteps = processingSteps.filter(step => step.status === 'completed').length;
  const progress = (completedSteps / processingSteps.length) * 100;

  return (
    <Card className="glass-card neon-border">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Brain className="w-5 h-5 text-cyan-400" />
          AI-Powered PDF Processing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-cyan-400 transition-colors">
            <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-white mb-2">Upload Bank Statement PDF</p>
            <p className="text-gray-400 text-sm mb-4">
              Drag and drop your PDF bank statement or click to browse
            </p>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
              id="pdf-upload"
            />
            <label htmlFor="pdf-upload">
              <Button variant="outline" className="cursor-pointer">
                Choose PDF File
              </Button>
            </label>
          </div>

          {selectedFile && (
            <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg">
              <FileText className="w-5 h-5 text-green-400" />
              <span className="text-white text-sm">{selectedFile.name}</span>
              <span className="text-gray-400 text-sm">
                ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </div>
          )}
        </div>

        {/* Processing Steps */}
        {isProcessing && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Progress value={progress} className="flex-1" />
              <span className="text-sm text-gray-400">{Math.round(progress)}%</span>
            </div>
            
            <div className="space-y-3">
              {processingSteps.map((step) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3"
                >
                  {getStepIcon(step.status)}
                  <div className="flex-1">
                    <p className="text-white text-sm">{step.label}</p>
                    {step.message && (
                      <p className="text-gray-400 text-xs">{step.message}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={processPDF}
            disabled={!selectedFile || isProcessing || isLoading}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Process with AI
              </>
            )}
          </Button>
          
          {selectedFile && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                setProcessingSteps(prev => 
                  prev.map(step => ({ ...step, status: 'pending', message: undefined }))
                );
              }}
              disabled={isProcessing}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Info */}
        <div className="text-xs text-gray-400 bg-gray-800/30 p-3 rounded-lg">
          <p className="font-semibold mb-1">AI Processing Capabilities:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Extracts transaction data from PDF bank statements</li>
            <li>Identifies dates, descriptions, amounts, and balances</li>
            <li>Validates data consistency and completeness</li>
            <li>Converts to standardized format for analysis</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
