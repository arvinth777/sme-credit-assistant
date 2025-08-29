'use client';

// import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  FileBarChart, 
  Calendar, 
  Copy,
  Trash2,
  Eye,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { RadialGauge } from '@/components/RadialGauge';
import { cn } from '@/lib/utils';

export default function HistoryPage() {
  const { cases, loadCase, deleteCase, resetCase } = useAppStore();
  // const [selectedCase, setSelectedCase] = useState<string | null>(null);

  const handleViewReport = (caseId: string) => {
    // Navigate to report page
    window.location.href = `/report/${caseId}`;
  };

  const handleDuplicateCase = (caseId: string) => {
    loadCase(caseId);
    resetCase(); // Reset what-if params
    window.location.href = '/';
  };

  const handleDeleteCase = (caseId: string) => {
    if (confirm('Are you sure you want to delete this case?')) {
      deleteCase(caseId);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/'}
                className="text-gray-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                <FileBarChart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Case History</h1>
                <p className="text-sm text-gray-400">View and manage saved analyses</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {cases.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <FileBarChart className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">No Cases Found</h2>
            <p className="text-gray-400 mb-6">Start by creating your first credit analysis</p>
            <Button
              onClick={() => window.location.href = '/'}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
            >
              Create New Analysis
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Saved Cases ({cases.length})</h2>
              <Badge variant="outline" className="text-gray-400">
                <Clock className="w-3 h-3 mr-1" />
                Last 30 days
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cases.map((caseItem, index) => (
                <motion.div
                  key={caseItem.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card neon-border hover:scale-105 transition-transform duration-300">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg mb-2">
                            {caseItem.name}
                          </CardTitle>
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Calendar className="w-4 h-4" />
                            {formatDate(caseItem.date)}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Badge
                            variant="outline"
                            className={cn(
                              "border px-2 py-1 text-xs",
                              getScoreColor(caseItem.score)
                            )}
                          >
                            {getScoreLabel(caseItem.score)}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      {/* Score Gauge */}
                      <div className="flex justify-center">
                        <RadialGauge
                          value={caseItem.score}
                          size="sm"
                          className="w-24 h-24"
                        />
                      </div>

                      {/* Key Metrics */}
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="text-center p-2 bg-white/5 rounded">
                          <p className="text-gray-400">DSCR</p>
                          <p className="text-white font-semibold">
                            {caseItem.metrics.dscr.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-center p-2 bg-white/5 rounded">
                          <p className="text-gray-400">Margin</p>
                          <p className="text-white font-semibold">
                            {(caseItem.metrics.margin * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      {/* Flags Summary */}
                      <div className="space-y-2">
                        <p className="text-xs text-gray-400 font-medium">Risk Flags:</p>
                        <div className="flex flex-wrap gap-1">
                          {caseItem.flags.slice(0, 3).map((flag, flagIndex) => (
                            <Badge
                              key={flagIndex}
                              variant="outline"
                              className={cn(
                                "text-xs px-2 py-1",
                                flag.level === 'red' && "border-red-500/20 text-red-400",
                                flag.level === 'yellow' && "border-yellow-500/20 text-yellow-400",
                                flag.level === 'green' && "border-green-500/20 text-green-400"
                              )}
                            >
                              {flag.level}
                            </Badge>
                          ))}
                          {caseItem.flags.length > 3 && (
                            <Badge variant="outline" className="text-xs px-2 py-1">
                              +{caseItem.flags.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => handleViewReport(caseItem.id)}
                          className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDuplicateCase(caseItem.id)}
                          className="flex-1"
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Duplicate
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteCase(caseItem.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
