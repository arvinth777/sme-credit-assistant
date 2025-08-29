'use client';

import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Flag } from '@/lib/types';
import { cn } from '@/lib/utils';

interface FlagsListProps {
  flags: Flag[];
  className?: string;
}

export function FlagsList({ flags, className }: FlagsListProps) {
  const getFlagIcon = (level: Flag['level']) => {
    switch (level) {
      case 'green':
        return <CheckCircle className="w-4 h-4" />;
      case 'yellow':
        return <AlertTriangle className="w-4 h-4" />;
      case 'red':
        return <XCircle className="w-4 h-4" />;
    }
  };

  const getFlagColor = (level: Flag['level']) => {
    switch (level) {
      case 'green':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'yellow':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'red':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
    }
  };

  const groupedFlags = flags.reduce((acc, flag) => {
    if (!acc[flag.level]) {
      acc[flag.level] = [];
    }
    acc[flag.level].push(flag);
    return acc;
  }, {} as Record<Flag['level'], Flag[]>);

  const levelOrder: Flag['level'][] = ['red', 'yellow', 'green'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn("glass-card neon-border", className)}>
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
            Risk Flags
            <Badge variant="outline" className="ml-auto">
              {flags.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {flags.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-4" />
              <p className="text-gray-400">No risk flags detected</p>
              <p className="text-sm text-gray-500">All metrics are within acceptable ranges</p>
            </div>
          ) : (
            <div className="space-y-4">
              {levelOrder.map(level => {
                const levelFlags = groupedFlags[level];
                if (!levelFlags || levelFlags.length === 0) return null;

                return (
                  <div key={level} className="space-y-2">
                    <div className="flex items-center gap-2">
                      {getFlagIcon(level)}
                      <span className={cn(
                        "text-sm font-medium capitalize",
                        level === 'green' && "text-green-400",
                        level === 'yellow' && "text-yellow-400",
                        level === 'red' && "text-red-400"
                      )}>
                        {level} Flags ({levelFlags.length})
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {levelFlags.map((flag, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Badge
                            variant="outline"
                            className={cn(
                              "border px-3 py-1 text-sm",
                              getFlagColor(level)
                            )}
                          >
                            {flag.message}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
