'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, User, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Narrative } from '@/lib/types';
import { cn } from '@/lib/utils';

interface NarrativePanelProps {
  narrative: Narrative;
  className?: string;
}

export function NarrativePanel({ narrative, className }: NarrativePanelProps) {
  const [activeTab, setActiveTab] = useState<'banker' | 'sme'>('banker');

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
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-3"
      >
        <div className="flex items-center gap-2">
          {getIcon(type)}
          <h4 className="font-medium text-white capitalize">{title}</h4>
          <Badge variant="outline" className="text-xs">
            {items.length}
          </Badge>
        </div>
        
        <div className="space-y-2">
          {items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "p-3 rounded-lg border text-sm",
                getColor(type)
              )}
            >
              {item}
            </motion.div>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn("glass-card neon-border", className)}>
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
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg mb-6">
                  <p className="text-white text-sm leading-relaxed">{narrative.summary}</p>
                </div>

                <div className="space-y-6">
                  {renderSection('Strengths', narrative.strengths, 'strengths')}
                  {renderSection('Risks', narrative.risks, 'risks')}
                  {renderSection('Watchouts', narrative.watchouts, 'watchouts')}
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent value="sme" className="mt-6 space-y-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg mb-6">
                  <p className="text-white text-sm leading-relaxed">{narrative.summary}</p>
                </div>

                <div className="space-y-6">
                  {renderSection('What\'s Working', narrative.strengths, 'strengths')}
                  {renderSection('Areas of Concern', narrative.risks, 'risks')}
                  {renderSection('Recommendations', narrative.watchouts, 'watchouts')}
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
