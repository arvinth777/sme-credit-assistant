'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  FileBarChart, 
  Download,
  Building2,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppStore } from '@/lib/store';
import { RadialGauge } from '@/components/RadialGauge';
import { KpiCard } from '@/components/KpiCard';
import { cn } from '@/lib/utils';
import { Case } from '@/lib/types';

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { cases, loadCase } = useAppStore();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [activeTab, setActiveTab] = useState<'banker' | 'sme'>('banker');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [id, setId] = useState<string>('');

  useEffect(() => {
    params.then(({ id: paramId }) => {
      setId(paramId);
      const targetCase = cases.find(c => c.id === paramId);
      if (targetCase) {
        setCaseData(targetCase);
        loadCase(paramId);
      }
    });
  }, [params, cases, loadCase]);

  // const formatCurrency = (value: number) => {
  //   return new Intl.NumberFormat('en-IN', {
  //     style: 'currency',
  //     currency: 'INR',
  //     minimumFractionDigits: 0,
  //     maximumFractionDigits: 0,
  //   }).format(value);
  // };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getIcon = (type: 'strengths' | 'risks' | 'watchouts') => {
    switch (type) {
      case 'strengths':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'risks':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'watchouts':
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getColor = (type: 'strengths' | 'risks' | 'watchouts') => {
    switch (type) {
      case 'strengths':
        return 'border-green-500/20 bg-green-500/5';
      case 'risks':
        return 'border-red-500/20 bg-red-500/5';
      case 'watchouts':
        return 'border-yellow-500/20 bg-yellow-500/5';
    }
  };

  const renderSection = (title: string, items: string[], type: 'strengths' | 'risks' | 'watchouts') => {
    if (items.length === 0) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {getIcon(type)}
          <h4 className="font-medium text-white capitalize">{title}</h4>
          <Badge variant="outline" className="text-xs">
            {items.length}
          </Badge>
        </div>
        
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={index}
              className={cn(
                "p-3 rounded-lg border text-sm",
                getColor(type)
              )}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FileBarChart className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Case Not Found</h2>
          <p className="text-gray-400 mb-6">The requested case could not be found</p>
          <Button
            onClick={() => window.location.href = '/history'}
            className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
          >
            Back to History
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/20 backdrop-blur-sm no-print">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/history'}
                className="text-gray-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to History
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                <FileBarChart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Credit Analysis Report</h1>
                <p className="text-sm text-gray-400">{caseData.name}</p>
              </div>
            </div>

            <Button
              onClick={() => window.print()}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Report Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Report Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <Card className="glass-card neon-border">
              <CardContent className="p-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                    <FileBarChart className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">SME Credit Analysis Report</h1>
                    <p className="text-gray-400">AI-Powered Credit Assessment</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  <div className="text-center p-4 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-400">Case Name</p>
                    <p className="text-lg font-semibold text-white">{caseData.name}</p>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-400">Analysis Date</p>
                    <p className="text-lg font-semibold text-white">{formatDate(caseData.date)}</p>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-400">Credit Score</p>
                    <p className="text-lg font-semibold text-white">{caseData.score}/100</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Score and Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <RadialGauge
              value={caseData.score}
              title="Credit Score"
              subtitle="Overall creditworthiness assessment"
              size="lg"
            />
            
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white mb-4">Key Financial Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <KpiCard
                  title="DSCR"
                  value={caseData.metrics.dscr.toFixed(2)}
                  subtitle="Debt Service Coverage Ratio"
                  color={caseData.metrics.dscr >= 1.5 ? 'green' : caseData.metrics.dscr >= 1.0 ? 'yellow' : 'red'}
                />
                <KpiCard
                  title="Operating Margin"
                  value={`${(caseData.metrics.margin * 100).toFixed(1)}%`}
                  subtitle="Profitability indicator"
                  color={caseData.metrics.margin >= 0.2 ? 'green' : caseData.metrics.margin >= 0.1 ? 'yellow' : 'red'}
                />
                <KpiCard
                  title="Interest Coverage"
                  value={caseData.metrics.icr.toFixed(2)}
                  subtitle="Interest Coverage Ratio"
                  color={caseData.metrics.icr >= 2 ? 'green' : caseData.metrics.icr >= 1 ? 'yellow' : 'red'}
                />
                <KpiCard
                  title="Cash Runway"
                  value={`${caseData.metrics.runway.toFixed(1)} months`}
                  subtitle="Liquidity indicator"
                  color={caseData.metrics.runway >= 3 ? 'green' : caseData.metrics.runway >= 1 ? 'yellow' : 'red'}
                />
              </div>
            </div>
          </motion.div>

          {/* Risk Flags */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass-card neon-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                  Risk Assessment
                  <Badge variant="outline" className="ml-auto">
                    {caseData.flags.length} flags
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['red', 'yellow', 'green'].map(level => {
                                         const levelFlags = caseData.flags.filter((f) => f.level === level as 'red' | 'yellow' | 'green');
                    if (levelFlags.length === 0) return null;

                    return (
                      <div key={level} className="space-y-2">
                        <div className="flex items-center gap-2">
                          {getIcon(level as 'strengths' | 'risks' | 'watchouts')}
                          <span className={cn(
                            "text-sm font-medium capitalize",
                            level === 'green' && "text-green-400",
                            level === 'yellow' && "text-yellow-400",
                            level === 'red' && "text-red-400"
                          )}>
                            {level} Flags ({levelFlags.length})
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                                                     {levelFlags.map((flag, index) => (
                            <div
                              key={index}
                              className={cn(
                                "p-2 rounded text-xs",
                                getColor(level as 'strengths' | 'risks' | 'watchouts')
                              )}
                            >
                              {flag.message}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="glass-card neon-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                  Credit Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'banker' | 'sme')}>
                  <TabsList className="grid w-full grid-cols-2 glass-card">
                    <TabsTrigger 
                      value="banker" 
                      className="flex items-center gap-2 data-[state=active]:step-active data-[state=inactive]:step-pending"
                    >
                      <Building2 className="w-4 h-4" />
                      Banker View
                    </TabsTrigger>
                    <TabsTrigger 
                      value="sme" 
                      className="flex items-center gap-2 data-[state=active]:step-active data-[state=inactive]:step-pending"
                    >
                      <User className="w-4 h-4" />
                      SME View
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="banker" className="mt-6 space-y-6">
                    <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <p className="text-white text-sm leading-relaxed">{caseData.narrative.summary}</p>
                    </div>

                    <div className="space-y-6">
                      {renderSection('Strengths', caseData.narrative.strengths, 'strengths')}
                      {renderSection('Risks', caseData.narrative.risks, 'risks')}
                      {renderSection('Watchouts', caseData.narrative.watchouts, 'watchouts')}
                    </div>
                  </TabsContent>

                  <TabsContent value="sme" className="mt-6 space-y-6">
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <p className="text-white text-sm leading-relaxed">{caseData.narrative.summary}</p>
                    </div>

                    <div className="space-y-6">
                      {renderSection('What\'s Working', caseData.narrative.strengths, 'strengths')}
                      {renderSection('Areas of Concern', caseData.narrative.risks, 'risks')}
                      {renderSection('Recommendations', caseData.narrative.watchouts, 'watchouts')}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center text-sm text-gray-400 border-t border-gray-800 pt-8"
          >
            <p>Generated by SME Credit Assistant on {formatDate(caseData.date)}</p>
            <p className="mt-1">This report is for informational purposes only and should not be considered as financial advice.</p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
