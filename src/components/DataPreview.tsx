'use client';

import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BankMonthly, GSTMonthly, PLRow } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DataPreviewProps {
  bankData: BankMonthly[];
  gstData: GSTMonthly[];
  plData: PLRow[];
  className?: string;
}

export function DataPreview({ bankData, gstData, plData, className }: DataPreviewProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // const formatPercentage = (value: number) => {
  //   return `${(value * 100).toFixed(1)}%`;
  // };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("space-y-6", className)}
    >
      {/* Bank Data */}
      {bankData.length > 0 && (
        <Card className="glass-card neon-border">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400"></div>
              Bank Statement (Monthly)
              <Badge variant="outline" className="ml-auto">
                {bankData.length} months
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead className="text-gray-300">Month</TableHead>
                    <TableHead className="text-gray-300 text-right">Inflows</TableHead>
                    <TableHead className="text-gray-300 text-right">Outflows</TableHead>
                    <TableHead className="text-gray-300 text-right">Net Flow</TableHead>
                    <TableHead className="text-gray-300 text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bankData.slice(-6).map((row, index) => (
                    <TableRow key={index} className="border-gray-800">
                      <TableCell className="text-white font-medium">{row.month}</TableCell>
                      <TableCell className="text-right text-green-400">
                        {formatCurrency(row.inflows)}
                      </TableCell>
                      <TableCell className="text-right text-red-400">
                        {formatCurrency(row.outflows)}
                      </TableCell>
                      <TableCell className={cn(
                        "text-right font-medium",
                        row.inflows - row.outflows >= 0 ? "text-green-400" : "text-red-400"
                      )}>
                        {formatCurrency(row.inflows - row.outflows)}
                      </TableCell>
                      <TableCell className="text-right text-white">
                        {formatCurrency(row.closing_balance || 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* GST Data */}
      {gstData.length > 0 && (
        <Card className="glass-card neon-border">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              GST Data (Monthly)
              <Badge variant="outline" className="ml-auto">
                {gstData.length} months
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead className="text-gray-300">Month</TableHead>
                    <TableHead className="text-gray-300 text-right">Outward Taxable</TableHead>
                    <TableHead className="text-gray-300 text-right">ITC</TableHead>
                    <TableHead className="text-gray-300 text-right">Tax Payable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gstData.slice(-6).map((row, index) => (
                    <TableRow key={index} className="border-gray-800">
                      <TableCell className="text-white font-medium">{row.month}</TableCell>
                      <TableCell className="text-right text-white">
                        {formatCurrency(row.outward_taxable)}
                      </TableCell>
                      <TableCell className="text-right text-green-400">
                        {formatCurrency(row.itc || 0)}
                      </TableCell>
                      <TableCell className="text-right text-red-400">
                        {formatCurrency(row.tax_payable || 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* P&L Data */}
      {plData.length > 0 && (
        <Card className="glass-card neon-border">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-400"></div>
              P&L Statement (Monthly)
              <Badge variant="outline" className="ml-auto">
                {plData.length} months
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead className="text-gray-300">Month</TableHead>
                    <TableHead className="text-gray-300 text-right">Revenue</TableHead>
                    <TableHead className="text-gray-300 text-right">Operating Expenses</TableHead>
                    <TableHead className="text-gray-300 text-right">Interest</TableHead>
                    <TableHead className="text-gray-300 text-right">EMI</TableHead>
                    <TableHead className="text-gray-300 text-right">Cash</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plData.slice(-6).map((row, index) => (
                    <TableRow key={index} className="border-gray-800">
                      <TableCell className="text-white font-medium">{row.month}</TableCell>
                      <TableCell className="text-right text-green-400">
                        {formatCurrency(row.revenue)}
                      </TableCell>
                      <TableCell className="text-right text-red-400">
                        {formatCurrency(row.operating_expenses)}
                      </TableCell>
                      <TableCell className="text-right text-orange-400">
                        {formatCurrency(row.interest_expense)}
                      </TableCell>
                      <TableCell className="text-right text-yellow-400">
                        {formatCurrency(row.emi_total)}
                      </TableCell>
                      <TableCell className="text-right text-blue-400">
                        {formatCurrency(row.cash_on_hand)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      {plData.length > 0 && (
        <Card className="glass-card neon-border">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
              Latest Month Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <p className="text-sm text-gray-400">Revenue</p>
                <p className="text-lg font-semibold text-green-400">
                  {formatCurrency(plData[plData.length - 1]?.revenue || 0)}
                </p>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <p className="text-sm text-gray-400">Expenses</p>
                <p className="text-lg font-semibold text-red-400">
                  {formatCurrency(plData[plData.length - 1]?.operating_expenses || 0)}
                </p>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <p className="text-sm text-gray-400">EMI</p>
                <p className="text-lg font-semibold text-yellow-400">
                  {formatCurrency(plData[plData.length - 1]?.emi_total || 0)}
                </p>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <p className="text-sm text-gray-400">Cash</p>
                <p className="text-lg font-semibold text-blue-400">
                  {formatCurrency(plData[plData.length - 1]?.cash_on_hand || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
