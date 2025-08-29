'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FileDropProps {
  type: 'bank' | 'gst' | 'pl';
  onFileSelect: (file: File | null) => void;
  onSampleData: () => void;
  acceptedFile?: File;
  isLoading?: boolean;
}

export function FileDrop({ 
  type, 
  onFileSelect, 
  onSampleData, 
  acceptedFile, 
  isLoading 
}: FileDropProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getTypeInfo = () => {
    switch (type) {
      case 'bank':
        return {
          title: 'Bank Statement',
          subtitle: 'Upload CSV or PDF with transaction data',
          accept: '.csv,.pdf',
          icon: FileText,
        };
      case 'gst':
        return {
          title: 'GST Data',
          subtitle: 'Upload XLSX with Month, Outward_Taxable, ITC, Tax_Payable',
          accept: '.xlsx',
          icon: FileText,
        };
      case 'pl':
        return {
          title: 'P&L Statement',
          subtitle: 'Upload XLSX with Month, Revenue, Operating_Expenses, Interest_Expense, EMI_Total, Cash_On_Hand',
          accept: '.xlsx',
          icon: FileText,
        };
    }
  };

  const typeInfo = getTypeInfo();
  const Icon = typeInfo.icon;

  const validateAndSelectFile = useCallback((file: File) => {
    // Basic validation
    if (type === 'bank' && !file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a CSV or PDF file for bank statements');
      return;
    }
    
    if ((type === 'gst' || type === 'pl') && !file.name.toLowerCase().endsWith('.xlsx')) {
      setError('Please upload an XLSX file');
      return;
    }

    const maxSize = type === 'bank' && file.name.toLowerCase().endsWith('.pdf') ? 20 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`File size must be less than ${maxSize / 1024 / 1024}MB`);
      return;
    }

    setError(null);
    onFileSelect(file);
  }, [type, onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const file = files[0];
      validateAndSelectFile(file);
    }
  }, [validateAndSelectFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      validateAndSelectFile(file);
    }
  }, [validateAndSelectFile]);

  return (
    <Card className={cn(
      "glass-card neon-border transition-all duration-300",
      isDragOver && "ring-2 ring-cyan-400/50 scale-105",
      acceptedFile && "ring-2 ring-green-400/50"
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10">
              <Icon className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white">{typeInfo.title}</h3>
              <p className="text-sm text-gray-400">{typeInfo.subtitle}</p>
            </div>
          </div>
          
          {acceptedFile && (
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">{acceptedFile.name}</span>
            </div>
          )}
        </div>

        {!acceptedFile ? (
          <motion.div
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
              isDragOver 
                ? "border-cyan-400/50 bg-cyan-400/5" 
                : "border-gray-600 hover:border-gray-500"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Upload className="w-8 h-8 mx-auto mb-4 text-gray-400" />
            <p className="text-white mb-2">Drag & drop your file here</p>
            <p className="text-sm text-gray-400 mb-4">or click to browse</p>
            
            <input
              type="file"
              accept={typeInfo.accept}
              onChange={handleFileInput}
              className="hidden"
              id={`file-input-${type}`}
            />
            
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => document.getElementById(`file-input-${type}`)?.click()}
                disabled={isLoading}
                className="neon-border"
              >
                Browse Files
              </Button>
              
              <Button
                variant="ghost"
                onClick={onSampleData}
                disabled={isLoading}
                className="text-cyan-400 hover:text-cyan-300"
              >
                Use Sample Data
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-white font-medium">{acceptedFile.name}</p>
                <p className="text-sm text-gray-400">
                  {(acceptedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
                             onClick={() => onFileSelect(null)}
              className="text-red-400 hover:text-red-300"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
          >
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-400">{error}</span>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
