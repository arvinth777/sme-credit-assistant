'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  Calculator, 
  MessageSquare, 
  FileBarChart,
  Play,
  History,
  Download,
  Settings,
  Building2,
  BarChart3,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { FileDrop } from '@/components/FileDrop';
import { KpiCard } from '@/components/KpiCard';
import { RadialGauge } from '@/components/RadialGauge';
import { FlagsList } from '@/components/FlagsList';
import { WhatIf } from '@/components/WhatIf';

import { DataPreview } from '@/components/DataPreview';
import { PDFProcessor } from '@/components/PDFProcessor';
import { EligibilityBanner } from '@/components/EligibilityBanner';
import { AdvisorBox } from '@/components/AdvisorBox';
import { parseBankCSV, parseGSTXLSX, parsePLXLSX, aggregateBankData, aggregateGSTData, aggregatePLData } from '@/lib/parsing';
import { BankMonthly } from '@/lib/types';
import { toast } from 'sonner';

const steps = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'extract', label: 'Extract', icon: FileText },
  { id: 'score', label: 'Score', icon: Calculator },
  { id: 'explain', label: 'Explain', icon: MessageSquare },
  { id: 'report', label: 'Report', icon: FileBarChart },
];

export default function Dashboard() {
  const {
    bankData,
    gstData,
    plData,
    metrics,
    flags,
    narrative,
    eligibility,
    aiAnalysis,
    currentStep,
    stepStatus,
    isLoading,
    sampleType,
    whatIfParams,
    setBankData,
    setGSTData,
    setPLData,
    setCurrentStep,
    setLoading,
    loadSampleData,
    processData,
    setWhatIfParams,
    saveCase,
  } = useAppStore();

  const [uploadedFiles, setUploadedFiles] = useState<{
    bank?: File;
    gst?: File;
    pl?: File;
  }>({});
  
  const [showPDFProcessor, setShowPDFProcessor] = useState(false);

  const handleFileSelect = async (type: 'bank' | 'gst' | 'pl', file: File | null) => {
    if (!file) {
      setUploadedFiles(prev => ({ ...prev, [type]: undefined }));
      return;
    }

    // Check if it's a PDF for bank statements
    if (type === 'bank' && file.name.toLowerCase().endsWith('.pdf')) {
      setShowPDFProcessor(true);
      setUploadedFiles(prev => ({ ...prev, [type]: file }));
      return;
    }

    setUploadedFiles(prev => ({ ...prev, [type]: file }));
    setLoading(true);

    try {
      let parsedData;
      
      switch (type) {
        case 'bank':
          parsedData = await parseBankCSV(file);
          const aggregatedBankData = aggregateBankData(parsedData);
          setBankData(aggregatedBankData);
          break;
        case 'gst':
          parsedData = await parseGSTXLSX(file);
          const aggregatedGSTData = aggregateGSTData(parsedData);
          setGSTData(aggregatedGSTData);
          break;
        case 'pl':
          parsedData = await parsePLXLSX(file);
          const aggregatedPLData = aggregatePLData(parsedData);
          setPLData(aggregatedPLData);
          break;
      }

      toast.success(`${type.toUpperCase()} file processed successfully`);
    } catch (error) {
      toast.error(`Error processing ${type.toUpperCase()} file`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePDFDataExtracted = (data: BankMonthly[]) => {
    setBankData(data);
    setShowPDFProcessor(false);
    toast.success('PDF bank statement processed successfully!');
  };

  const handlePDFError = (error: string) => {
    toast.error(error);
    setShowPDFProcessor(false);
  };

  const handleProcessData = () => {
    if (plData.length === 0) {
      toast.error('Please upload P&L data first');
      return;
    }
    processData();
  };

  const handleSampleData = (type: 'pass' | 'fail') => {
    loadSampleData(type);
  };

  const handleSaveCase = () => {
    const caseName = prompt('Enter case name:');
    if (caseName && metrics && narrative) {
      saveCase(caseName);
      toast.success('Case saved successfully');
    }
  };

  const canProcess = plData.length > 0;
  const hasData = bankData.length > 0 || gstData.length > 0 || plData.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                <FileBarChart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">SME Credit Assistant</h1>
                <p className="text-sm text-gray-400">AI-Powered Credit Analysis</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSampleData(sampleType === 'pass' ? 'fail' : 'pass')}
                className="text-gray-400 hover:text-white"
              >
                Sample: {sampleType.toUpperCase()}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/history'}
                className="text-gray-400 hover:text-white"
              >
                <History className="w-4 h-4 mr-2" />
                History
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Step Progress */}
      <div className="border-b border-gray-800 bg-black/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const status = stepStatus.find(s => s.step === step.id);
              const isActive = status?.active;
              const isCompleted = status?.completed;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`
                      w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                      ${isActive ? 'step-active scale-110' : isCompleted ? 'step-completed' : 'step-pending'}
                    `}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`
                      text-xs mt-2 font-medium transition-colors
                      ${isActive ? 'text-white' : isCompleted ? 'text-green-400' : 'text-gray-500'}
                    `}>
                      {step.label}
                    </span>
                  </div>
                  
                  {index < steps.length - 1 && (
                    <div className={`
                      w-16 h-0.5 mx-4 transition-colors
                      ${isCompleted ? 'bg-green-500' : 'bg-gray-600'}
                    `} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {currentStep === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Upload Financial Documents</h2>
                <p className="text-gray-400">Upload your bank statements, GST data, and P&L statements for analysis</p>
              </div>

              {showPDFProcessor ? (
                <div className="max-w-2xl mx-auto">
                  <div className="mb-6">
                    <Button
                      variant="outline"
                      onClick={() => setShowPDFProcessor(false)}
                      className="mb-4"
                    >
                      ← Back to File Upload
                    </Button>
                  </div>
                  <PDFProcessor
                    onDataExtracted={handlePDFDataExtracted}
                    onError={handlePDFError}
                    isLoading={isLoading}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FileDrop
                    type="bank"
                    onFileSelect={(file) => handleFileSelect('bank', file)}
                    onSampleData={() => handleSampleData(sampleType)}
                    acceptedFile={uploadedFiles.bank}
                    isLoading={isLoading}
                  />
                  
                  <FileDrop
                    type="gst"
                    onFileSelect={(file) => handleFileSelect('gst', file)}
                    onSampleData={() => handleSampleData(sampleType)}
                    acceptedFile={uploadedFiles.gst}
                    isLoading={isLoading}
                  />
                  
                  <FileDrop
                    type="pl"
                    onFileSelect={(file) => handleFileSelect('pl', file)}
                    onSampleData={() => handleSampleData(sampleType)}
                    acceptedFile={uploadedFiles.pl}
                    isLoading={isLoading}
                  />
                </div>
              )}

              <div className="flex justify-center">
                <Button
                  onClick={handleProcessData}
                  disabled={!canProcess || isLoading}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-3"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Play className="w-4 h-4" />
                      Process Data
                    </div>
                  )}
                </Button>
              </div>
            </motion.div>
          )}

          {currentStep === 'extract' && hasData && (
            <motion.div
              key="extract"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Data Extraction Complete</h2>
                <p className="text-gray-400">Review the extracted financial data below</p>
              </div>

              <DataPreview
                bankData={bankData}
                gstData={gstData}
                plData={plData}
              />

              <div className="flex justify-center mt-8">
                <Button
                  onClick={() => setCurrentStep('score')}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-3"
                >
                  Continue to Scoring
                </Button>
              </div>
            </motion.div>
          )}

          {currentStep === 'score' && metrics && (
            <motion.div
              key="score"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Credit Score Analysis</h2>
                <p className="text-gray-400">Comprehensive financial metrics and risk assessment</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <RadialGauge
                    value={metrics.score}
                    title="Credit Score"
                    subtitle="Overall creditworthiness"
                    size="lg"
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <KpiCard
                      title="Margin"
                      value={formatPercentage(metrics.margin)}
                      subtitle="Operating margin"
                      color={metrics.margin >= 0.2 ? 'green' : metrics.margin >= 0.1 ? 'yellow' : 'red'}
                    />
                    <KpiCard
                      title="DSCR"
                      value={metrics.dscr.toFixed(2)}
                      subtitle="Debt service coverage"
                      color={metrics.dscr >= 1.5 ? 'green' : metrics.dscr >= 1.0 ? 'yellow' : 'red'}
                    />
                    <KpiCard
                      title="ICR"
                      value={metrics.icr.toFixed(2)}
                      subtitle="Interest coverage ratio"
                      color={metrics.icr >= 2 ? 'green' : metrics.icr >= 1 ? 'yellow' : 'red'}
                    />
                    <KpiCard
                      title="Runway"
                      value={`${metrics.runway.toFixed(1)}m`}
                      subtitle="Cash runway"
                      color={metrics.runway >= 3 ? 'green' : metrics.runway >= 1 ? 'yellow' : 'red'}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <FlagsList flags={flags} />
                  <WhatIf
                    params={whatIfParams}
                    onParamsChange={setWhatIfParams}
                    onReset={() => setWhatIfParams({ revenueChange: 0, emiChange: 0 })}
                  />
                </div>
              </div>

              <div className="flex justify-center mt-8">
                <Button
                  onClick={() => setCurrentStep('explain')}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-3"
                >
                  Continue to Analysis
                </Button>
              </div>
            </motion.div>
          )}

          {currentStep === 'explain' && narrative && (
            <motion.div
              key="explain"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Credit Analysis Report</h2>
                <p className="text-gray-400">Detailed insights and recommendations</p>
              </div>

              {/* SME vs Lender Tabs */}
              <Tabs defaultValue="sme" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8">
                  <TabsTrigger value="sme" className="text-white">SME View</TabsTrigger>
                  <TabsTrigger value="lender" className="text-white">Lender View</TabsTrigger>
                </TabsList>

                <TabsContent value="sme" className="space-y-6">
                  {/* Eligibility Banner */}
                  {eligibility && (
                    <EligibilityBanner eligibility={eligibility} view="sme" />
                  )}

                  {/* SME KPIs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <KpiCard
                      title="Credit Score"
                      value={`${metrics?.score || 0}/100`}
                      subtitle="Overall Rating"
                      icon={<BarChart3 className="w-4 h-4" />}
                      color="blue"
                    />
                    <KpiCard
                      title="EMI Coverage"
                      value={`${metrics?.dscr || 0}x`}
                      subtitle="Debt Service"
                      icon={<Shield className="w-4 h-4" />}
                      color="green"
                    />
                    <KpiCard
                      title="Cash Runway"
                      value={`${metrics?.runway || 0} months`}
                      subtitle="Survival Period"
                      icon={<AlertTriangle className="w-4 h-4" />}
                      color="yellow"
                    />
                    <KpiCard
                      title="Safe Borrowing"
                      value={`₹${metrics?.safeBorrowing?.toLocaleString() || 0}`}
                      subtitle="Additional Limit"
                      icon={<Building2 className="w-4 h-4" />}
                      color="blue"
                    />
                  </div>

                  {/* SME Narrative */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="text-white">Your Credit Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-300 leading-relaxed">
                        {aiAnalysis?.narratives?.sme || narrative?.summary || 'Analysis in progress...'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Advisor Box */}
                  {aiAnalysis?.recommendations && (
                    <AdvisorBox 
                      recommendations={aiAnalysis.recommendations} 
                      eligibility={eligibility?.eligible || false}
                    />
                  )}
                </TabsContent>

                <TabsContent value="lender" className="space-y-6">
                  {/* Eligibility Banner */}
                  {eligibility && (
                    <EligibilityBanner eligibility={eligibility} view="lender" />
                  )}

                  {/* Lender KPIs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <KpiCard
                      title="DSCR"
                      value={metrics?.dscr?.toFixed(2) || '0.00'}
                      subtitle="Debt Service Coverage"
                      icon={<BarChart3 className="w-4 h-4" />}
                      color="blue"
                    />
                    <KpiCard
                      title="Margin"
                      value={`${((metrics?.margin || 0) * 100).toFixed(1)}%`}
                      subtitle="Profit Margin"
                      icon={<Shield className="w-4 h-4" />}
                      color="green"
                    />
                    <KpiCard
                      title="ICR"
                      value={metrics?.icr?.toFixed(2) || '0.00'}
                      subtitle="Interest Coverage"
                      icon={<AlertTriangle className="w-4 h-4" />}
                      color="yellow"
                    />
                    <KpiCard
                      title="Volatility"
                      value={metrics?.expenseVolatility?.toFixed(2) || '0.00'}
                      subtitle="Expense Stability"
                      icon={<Building2 className="w-4 h-4" />}
                      color="blue"
                    />
                  </div>

                  {/* Lender Narrative */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="text-white">Technical Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-300 leading-relaxed">
                        {aiAnalysis?.narratives?.banker || narrative?.summary || 'Analysis in progress...'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Compliance Panel */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="text-white">Compliance Assessment</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400">Status:</span>
                          <Badge variant={aiAnalysis?.compliance?.status === 'Meets' ? 'default' : 'destructive'}>
                            {aiAnalysis?.compliance?.status || 'Pending'}
                          </Badge>
                        </div>
                        {aiAnalysis?.compliance?.issues && aiAnalysis.compliance.issues.length > 0 && (
                          <div>
                            <span className="text-gray-400 text-sm">Issues:</span>
                            <ul className="mt-2 space-y-1">
                              {aiAnalysis.compliance.issues.map((issue: string, index: number) => (
                                <li key={index} className="text-red-400 text-sm">• {issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Audit Anchors */}
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="text-white">Audit Anchors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Bank Statements:</span>
                          <span className="text-white">{bankData.length} months</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">GST Returns:</span>
                          <span className="text-white">{gstData.length} months</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">P&L Statements:</span>
                          <span className="text-white">{plData.length} months</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Quick Actions */}
              <Card className="glass-card neon-border mt-8">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleSaveCase}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Save Case
                  </Button>
                  
                  <Button
                    onClick={() => setCurrentStep('report')}
                    className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                  >
                    <FileBarChart className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep('upload')}
                    className="w-full"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    New Analysis
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {currentStep === 'report' && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Credit Analysis Report</h2>
                <p className="text-gray-400">Comprehensive analysis and recommendations</p>
              </div>

              {/* Print-only header */}
              <div className="hidden print:block mb-8">
                <h1 className="text-2xl font-bold text-black">SME Credit Assistant - Credit Analysis Report</h1>
                <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
              </div>

              {/* Report Content */}
              <div className="space-y-6 print:space-y-4">
                {/* Business Overview */}
                <Card className="glass-card neon-border print:border-none print:shadow-none">
                  <CardHeader>
                    <CardTitle className="text-white print:text-black flex items-center gap-2">
                      <Building2 className="w-5 h-5" />
                      Business Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <p className="text-sm text-gray-400 print:text-gray-600">Avg Monthly Revenue</p>
                        <p className="text-lg font-semibold text-white print:text-black">
                          ₹{plData && plData.length > 0 
                            ? (plData.reduce((sum, row) => sum + row.revenue, 0) / plData.length).toLocaleString(undefined, { maximumFractionDigits: 0 })
                            : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-400 print:text-gray-600">Avg Monthly Expenses</p>
                        <p className="text-lg font-semibold text-white print:text-black">
                          ₹{plData && plData.length > 0 
                            ? (plData.reduce((sum, row) => sum + row.operating_expenses, 0) / plData.length).toLocaleString(undefined, { maximumFractionDigits: 0 })
                            : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-400 print:text-gray-600">Latest Bank Balance</p>
                        <p className="text-lg font-semibold text-white print:text-black">
                          ₹{bankData && bankData.length > 0 
                            ? (bankData[bankData.length - 1].closing_balance || 0).toLocaleString()
                            : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-400 print:text-gray-600">Avg GST Turnover</p>
                        <p className="text-lg font-semibold text-white print:text-black">
                          ₹{gstData && gstData.length > 0 
                            ? (gstData.reduce((sum, row) => sum + row.outward_taxable, 0) / gstData.length).toLocaleString(undefined, { maximumFractionDigits: 0 })
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Key Metrics */}
                <Card className="glass-card neon-border print:border-none print:shadow-none">
                  <CardHeader>
                    <CardTitle className="text-white print:text-black flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Key Financial Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div className="text-center p-4 bg-gray-800/50 print:bg-gray-100 rounded-lg">
                        <p className="text-sm text-gray-400 print:text-gray-600">Margin</p>
                        <p className="text-2xl font-bold text-white print:text-black">
                          {metrics?.margin ? `${(metrics.margin * 100).toFixed(1)}%` : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-800/50 print:bg-gray-100 rounded-lg">
                        <p className="text-sm text-gray-400 print:text-gray-600">DSCR</p>
                        <p className="text-2xl font-bold text-white print:text-black">
                          {metrics?.dscr ? metrics.dscr.toFixed(2) : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-800/50 print:bg-gray-100 rounded-lg">
                        <p className="text-sm text-gray-400 print:text-gray-600">Interest Coverage</p>
                        <p className="text-2xl font-bold text-white print:text-black">
                          {metrics?.icr ? metrics.icr.toFixed(2) : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-800/50 print:bg-gray-100 rounded-lg">
                        <p className="text-sm text-gray-400 print:text-gray-600">Runway</p>
                        <p className="text-2xl font-bold text-white print:text-black">
                          {metrics?.runway ? `${metrics.runway.toFixed(1)}m` : 'N/A'}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-800/50 print:bg-gray-100 rounded-lg">
                        <p className="text-sm text-gray-400 print:text-gray-600">Score</p>
                        <p className="text-2xl font-bold text-white print:text-black">
                          {metrics?.score ? `${metrics.score}/100` : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Risk Flags */}
                {flags && flags.length > 0 && (
                  <Card className="glass-card neon-border print:border-none print:shadow-none">
                    <CardHeader>
                      <CardTitle className="text-white print:text-black flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Risk Assessment
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <FlagsList flags={flags} />
                    </CardContent>
                  </Card>
                )}

                {/* Narrative */}
                {narrative && (
                  <Card className="glass-card neon-border print:border-none print:shadow-none">
                    <CardHeader>
                      <CardTitle className="text-white print:text-black flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        Analysis Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-300 print:text-gray-700">{narrative.summary}</p>
                      
                      {narrative.strengths.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-green-400 print:text-green-700 mb-2">Strengths</h4>
                          <ul className="list-disc list-inside space-y-1 text-gray-300 print:text-gray-700">
                            {narrative.strengths.map((strength, index) => (
                              <li key={index}>{strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {narrative.risks.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-red-400 print:text-red-700 mb-2">Risks</h4>
                          <ul className="list-disc list-inside space-y-1 text-gray-300 print:text-gray-700">
                            {narrative.risks.map((risk, index) => (
                              <li key={index}>{risk}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {narrative.watchouts.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-yellow-400 print:text-yellow-700 mb-2">Watchouts</h4>
                          <ul className="list-disc list-inside space-y-1 text-gray-300 print:text-gray-700">
                            {narrative.watchouts.map((watchout, index) => (
                              <li key={index}>{watchout}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Audit Anchors */}
                <Card className="glass-card neon-border print:border-none print:shadow-none">
                  <CardHeader>
                    <CardTitle className="text-white print:text-black flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Audit Anchors
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <p className="text-gray-400 print:text-gray-600">Data Sources:</p>
                        <ul className="list-disc list-inside text-gray-300 print:text-gray-700">
                          <li>Bank Statements (6 months)</li>
                          <li>GST Returns (6 months)</li>
                          <li>P&L Statements (6 months)</li>
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <p className="text-gray-400 print:text-gray-600">Analysis Date:</p>
                        <p className="text-gray-300 print:text-gray-700">{new Date().toLocaleDateString()}</p>
                        <p className="text-gray-400 print:text-gray-600">Report ID:</p>
                        <p className="text-gray-300 print:text-gray-700">{Date.now().toString(36)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center mt-8 print:hidden">
                <Button
                  onClick={() => window.print()}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep('explain')}
                >
                  Back to Analysis
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
