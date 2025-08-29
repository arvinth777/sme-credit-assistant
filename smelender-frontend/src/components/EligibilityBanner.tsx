'use client';

import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eligibility } from '@/lib/types';
import { getEligibilityStatus } from '@/lib/eligibility';

interface EligibilityBannerProps {
  eligibility: Eligibility;
  view: 'sme' | 'lender';
}

export function EligibilityBanner({ eligibility, view }: EligibilityBannerProps) {
  const status = getEligibilityStatus(eligibility);

  const getIcon = () => {
    if (status.status === 'eligible') {
      return <CheckCircle className="w-6 h-6 text-green-400" />;
    } else {
      return <XCircle className="w-6 h-6 text-red-400" />;
    }
  };

  const getSmeMessage = () => {
    if (status.status === 'eligible') {
      return `✅ Eligible for Loan. ${eligibility.reasons.slice(0, 2).join(', ')}`;
    } else {
      return `❌ Not Eligible. ${eligibility.reasons.slice(0, 2).join(', ')}`;
    }
  };

  const getLenderMessage = () => {
    if (status.status === 'eligible') {
      return `Eligible for Loan - Meets DSCR, Margin, and Runway thresholds`;
    } else {
      return `Not Eligible - ${eligibility.reasons.join(', ')}`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className={`glass-card border-2 ${status.color}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {getIcon()}
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  {view === 'sme' ? getSmeMessage() : getLenderMessage()}
                </h3>
                {view === 'lender' && (
                  <div className="flex gap-2 mt-2">
                    <Badge variant={status.status === 'eligible' ? 'default' : 'destructive'}>
                      {status.status === 'eligible' ? 'Approved' : 'Declined'}
                    </Badge>
                    <Badge variant="outline">
                      Score: {eligibility.reasons.length > 0 ? 'Pass' : 'Fail'}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            
            {view === 'lender' && (
              <div className="text-right">
                <div className="text-sm text-gray-400 mb-1">Eligibility Result</div>
                <div className={`text-2xl font-bold ${status.status === 'eligible' ? 'text-green-400' : 'text-red-400'}`}>
                  {status.status === 'eligible' ? 'PASS' : 'FAIL'}
                </div>
              </div>
            )}
          </div>

          {view === 'sme' && eligibility.reasons.length > 2 && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Additional factors:</div>
              <div className="flex flex-wrap gap-2">
                {eligibility.reasons.slice(2).map((reason, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {reason}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {view === 'lender' && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-400 mb-1">Thresholds Met:</div>
                  <div className="text-white">
                    {eligibility.reasons.filter(r => r.includes('Meets')).length} / 3
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 mb-1">Risk Level:</div>
                  <div className={`font-medium ${status.status === 'eligible' ? 'text-green-400' : 'text-red-400'}`}>
                    {status.status === 'eligible' ? 'Low' : 'High'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
