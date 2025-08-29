'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  trendLabel?: string;
  className?: string;
  icon?: React.ReactNode;
  color?: 'green' | 'yellow' | 'red' | 'blue';
}

export function KpiCard({ 
  title, 
  value, 
  subtitle, 
  trend, 
  trendLabel, 
  className,
  icon,
  color = 'blue'
}: KpiCardProps) {
  const getColorClasses = () => {
    switch (color) {
      case 'green':
        return 'border-green-500/20 bg-green-500/5';
      case 'yellow':
        return 'border-yellow-500/20 bg-yellow-500/5';
      case 'red':
        return 'border-red-500/20 bg-red-500/5';
      case 'blue':
      default:
        return 'border-cyan-500/20 bg-cyan-500/5';
    }
  };

  const getTrendIcon = () => {
    if (!trend) return <Minus className="w-4 h-4 text-gray-400" />;
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-400" />;
    return <TrendingDown className="w-4 h-4 text-red-400" />;
  };

  const getTrendColor = () => {
    if (!trend) return 'text-gray-400';
    if (trend > 0) return 'text-green-400';
    return 'text-red-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className={cn(
        "glass-card neon-border border-l-4",
        getColorClasses(),
        className
      )}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {icon && (
                  <div className="p-1 rounded-md bg-white/10">
                    {icon}
                  </div>
                )}
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
                  {title}
                </h3>
              </div>
              
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </span>
                
                {trend !== undefined && (
                  <div className={cn(
                    "flex items-center gap-1 text-sm font-medium",
                    getTrendColor()
                  )}>
                    {getTrendIcon()}
                    <span>{Math.abs(trend).toFixed(1)}%</span>
                  </div>
                )}
              </div>
              
              {subtitle && (
                <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
              )}
              
              {trendLabel && (
                <p className="text-xs text-gray-500 mt-1">{trendLabel}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
