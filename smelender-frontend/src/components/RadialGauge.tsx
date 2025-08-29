'use client';

import { motion } from 'framer-motion';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface RadialGaugeProps {
  value: number;
  maxValue?: number;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function RadialGauge({ 
  value, 
  maxValue = 100, 
  title = 'Score', 
  subtitle,
  size = 'md',
  className 
}: RadialGaugeProps) {
  const percentage = Math.min((value / maxValue) * 100, 100);
  
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-32 w-32';
      case 'lg':
        return 'h-48 w-48';
      default:
        return 'h-40 w-40';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // green
    if (score >= 60) return '#f59e0b'; // yellow
    if (score >= 40) return '#f97316'; // orange
    return '#ef4444'; // red
  };

  const data = [
    {
      name: 'score',
      value: percentage,
      fill: getScoreColor(value),
    },
  ];

  const backgroundData = [
    {
      name: 'background',
      value: 100,
      fill: 'rgba(255, 255, 255, 0.1)',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
    >
      <Card className={cn("glass-card neon-border", className)}>
        <CardContent className="p-6">
          <div className="text-center">
            {title && (
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">
                {title}
              </h3>
            )}
            
            <div className="flex justify-center mb-4">
              <div className={cn("relative", getSizeClasses())}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="90%"
                    data={backgroundData}
                    startAngle={180}
                    endAngle={0}
                  >
                    <RadialBar
                      dataKey="value"
                      cornerRadius={10}
                      fill="rgba(255, 255, 255, 0.1)"
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                
                <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="90%"
                    data={data}
                    startAngle={180}
                    endAngle={0}
                  >
                    <RadialBar
                      dataKey="value"
                      cornerRadius={10}
                      fill={getScoreColor(value)}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="text-3xl font-bold text-white"
                    >
                      {value}
                    </motion.div>
                    <div className="text-xs text-gray-400">/ {maxValue}</div>
                  </div>
                </div>
              </div>
            </div>
            
            {subtitle && (
              <p className="text-sm text-gray-400">{subtitle}</p>
            )}
            
            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-xs text-gray-400">0-39</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-xs text-gray-400">40-59</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-xs text-gray-400">60-79</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-xs text-gray-400">80-100</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
