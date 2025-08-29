'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { WhatIfParams } from '@/lib/types';
import { cn } from '@/lib/utils';

interface WhatIfProps {
  params: WhatIfParams;
  onParamsChange: (params: WhatIfParams) => void;
  onReset: () => void;
  className?: string;
}

export function WhatIf({ params, onParamsChange, onReset, className }: WhatIfProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleRevenueChange = (value: number[]) => {
    onParamsChange({ ...params, revenueChange: value[0] });
  };

  const handleEMIChange = (value: number[]) => {
    onParamsChange({ ...params, emiChange: value[0] });
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-400';
    if (change < 0) return 'text-red-400';
    return 'text-gray-400';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn("glass-card neon-border", className)}>
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-400"></div>
              What-If Simulator
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-400 hover:text-white"
              >
                {isExpanded ? 'Collapse' : 'Expand'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onReset}
                className="text-gray-400 hover:text-white"
                disabled={params.revenueChange === 0 && params.emiChange === 0}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Current Changes Summary */}
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className={cn("flex items-center gap-1", getChangeColor(params.revenueChange))}>
                    {getChangeIcon(params.revenueChange)}
                    <span className="text-lg font-semibold">
                      {params.revenueChange > 0 ? '+' : ''}{params.revenueChange}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">Revenue</p>
                </div>
                
                <div className="w-px h-8 bg-gray-600"></div>
                
                <div className="text-center">
                  <div className={cn("flex items-center gap-1", getChangeColor(params.emiChange))}>
                    {getChangeIcon(params.emiChange)}
                    <span className="text-lg font-semibold">
                      {params.emiChange > 0 ? '+' : ''}{params.emiChange}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">EMI</p>
                </div>
              </div>
              
              <Badge 
                variant="outline" 
                className={cn(
                  "border px-3 py-1",
                  params.revenueChange === 0 && params.emiChange === 0 
                    ? "text-gray-400 border-gray-500" 
                    : "text-cyan-400 border-cyan-500"
                )}
              >
                {params.revenueChange === 0 && params.emiChange === 0 ? 'No Changes' : 'Simulating'}
              </Badge>
            </div>

            {/* Sliders */}
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-6"
              >
                {/* Revenue Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-300">Revenue Change</label>
                    <span className={cn("text-sm font-semibold", getChangeColor(params.revenueChange))}>
                      {params.revenueChange > 0 ? '+' : ''}{params.revenueChange}%
                    </span>
                  </div>
                  <Slider
                    value={[params.revenueChange]}
                    onValueChange={handleRevenueChange}
                    max={30}
                    min={-20}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>-20%</span>
                    <span>0%</span>
                    <span>+30%</span>
                  </div>
                </div>

                {/* EMI Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-300">EMI Change</label>
                    <span className={cn("text-sm font-semibold", getChangeColor(params.emiChange))}>
                      {params.emiChange > 0 ? '+' : ''}{params.emiChange}%
                    </span>
                  </div>
                  <Slider
                    value={[params.emiChange]}
                    onValueChange={handleEMIChange}
                    max={30}
                    min={-30}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>-30%</span>
                    <span>0%</span>
                    <span>+30%</span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Quick Scenarios:</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onParamsChange({ revenueChange: 10, emiChange: 0 })}
                      className="text-xs"
                    >
                      Revenue +10%
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onParamsChange({ revenueChange: -10, emiChange: 0 })}
                      className="text-xs"
                    >
                      Revenue -10%
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onParamsChange({ revenueChange: 0, emiChange: 10 })}
                      className="text-xs"
                    >
                      EMI +10%
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onParamsChange({ revenueChange: 0, emiChange: -10 })}
                      className="text-xs"
                    >
                      EMI -10%
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
