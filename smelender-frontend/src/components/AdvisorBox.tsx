'use client';

import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, Shield, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AdvisorBoxProps {
  recommendations: string[];
  eligibility: boolean;
}

export function AdvisorBox({ recommendations, eligibility }: AdvisorBoxProps) {
  const getIcon = (index: number) => {
    const icons = [Lightbulb, TrendingUp, Shield, Target];
    const Icon = icons[index % icons.length];
    return <Icon className="w-4 h-4" />;
  };

  const getPriorityColor = (index: number) => {
    if (index === 0) return 'text-red-400 bg-red-400/10 border-red-400/20';
    if (index === 1) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            Your Action Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recommendations.slice(0, 5).map((recommendation, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${getPriorityColor(index)}`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getIcon(index)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white mb-1">
                    {index === 0 ? 'Priority Action' : index === 1 ? 'Important Step' : 'Consider This'}
                  </div>
                  <div className="text-sm text-gray-300">
                    {recommendation}
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {index === 0 ? 'High' : index === 1 ? 'Medium' : 'Low'}
                </Badge>
              </motion.div>
            ))}
          </div>

          {eligibility ? (
            <div className="mt-6 p-4 bg-green-400/10 border border-green-400/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-sm font-medium text-green-400">Good News!</span>
              </div>
              <p className="text-sm text-gray-300">
                You&apos;re eligible for credit. Focus on maintaining your current financial discipline and building on your strengths.
              </p>
            </div>
          ) : (
            <div className="mt-6 p-4 bg-yellow-400/10 border border-yellow-400/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium text-yellow-400">Focus Areas</span>
              </div>
              <p className="text-sm text-gray-300">
                Work on the priority actions above to improve your credit eligibility. Small changes can make a big difference.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
