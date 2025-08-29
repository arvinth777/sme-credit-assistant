import { parse } from 'csv-parse';
import * as ExcelJS from 'exceljs';
import { BankRow, GSTRow, PLRow, BankMonthly, GSTMonthly, ColumnMapping } from './types';

// Parse CSV file (Bank statements)
export async function parseBankCSV(file: File, columnMapping?: ColumnMapping): Promise<BankRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      
      parse(csv, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }, (err, records) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          const defaultMapping: ColumnMapping = {
            date: 'Date',
            description: 'Description',
            debit: 'Debit',
            credit: 'Credit',
            balance: 'Balance',
          };

          const mapping = columnMapping || defaultMapping;
          
          const bankRows: BankRow[] = records.map((record: unknown) => {
            const rec = record as Record<string, string>;
            return {
              date: rec[mapping.date] || '',
              description: rec[mapping.description] || '',
              debit: parseFloat(rec[mapping.debit] || '0'),
              credit: parseFloat(rec[mapping.credit] || '0'),
              balance: parseFloat(rec[mapping.balance] || '0'),
            };
          });

          resolve(bankRows);
        } catch (error) {
          reject(error);
        }
      });
    };
    reader.readAsText(file);
  });
}

// Parse XLSX file (GST data)
export async function parseGSTXLSX(file: File): Promise<GSTRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result as ArrayBuffer;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(data);
        
        const worksheet = workbook.getWorksheet(1);
        if (!worksheet) {
          throw new Error('No worksheet found');
        }

        const gstRows: GSTRow[] = [];
        
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber === 1) return; // Skip header row
          
          const month = row.getCell(1).value?.toString() || '';
          const outward_taxable = parseFloat(row.getCell(2).value?.toString() || '0');
          const itc = parseFloat(row.getCell(3).value?.toString() || '0');
          const tax_payable = parseFloat(row.getCell(4).value?.toString() || '0');
          
          gstRows.push({
            month,
            outward_taxable,
            itc,
            tax_payable,
          });
        });

        resolve(gstRows);
      } catch (error) {
        reject(error);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

// Parse XLSX file (P&L data)
export async function parsePLXLSX(file: File): Promise<PLRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result as ArrayBuffer;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(data);
        
        const worksheet = workbook.getWorksheet(1);
        if (!worksheet) {
          throw new Error('No worksheet found');
        }

        const plRows: PLRow[] = [];
        
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber === 1) return; // Skip header row
          
          const month = row.getCell(1).value?.toString() || '';
          const revenue = parseFloat(row.getCell(2).value?.toString() || '0');
          const operating_expenses = parseFloat(row.getCell(3).value?.toString() || '0');
          const interest_expense = parseFloat(row.getCell(4).value?.toString() || '0');
          const emi_total = parseFloat(row.getCell(5).value?.toString() || '0');
          const cash_on_hand = parseFloat(row.getCell(6).value?.toString() || '0');
          
          plRows.push({
            month,
            revenue,
            operating_expenses,
            interest_expense,
            emi_total,
            cash_on_hand,
          });
        });

        resolve(plRows);
      } catch (error) {
        reject(error);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

// Convert bank rows to monthly aggregated data
export function aggregateBankData(bankRows: BankRow[]): BankMonthly[] {
  const monthlyData: { [key: string]: BankMonthly } = {};

  bankRows.forEach(row => {
    const date = new Date(row.date);
    const monthKey = date.toISOString().slice(0, 7); // YYYY-MM format

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: monthKey,
        inflows: 0,
        outflows: 0,
        closing_balance: 0,
      };
    }

    monthlyData[monthKey].inflows += row.credit;
    monthlyData[monthKey].outflows += row.debit;
    monthlyData[monthKey].closing_balance = row.balance; // Use last balance of the month
  });

  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
}

// Convert GST rows to monthly data
export function aggregateGSTData(gstRows: GSTRow[]): GSTMonthly[] {
  return gstRows.map(row => ({
    month: row.month,
    outward_taxable: row.outward_taxable,
    itc: row.itc,
    tax_payable: row.tax_payable,
  })).sort((a, b) => a.month.localeCompare(b.month));
}

// Convert P&L rows to monthly data
export function aggregatePLData(plRows: PLRow[]): PLRow[] {
  return plRows.sort((a, b) => a.month.localeCompare(b.month));
}

// Detect CSV headers for column mapping
export function detectCSVHeaders(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const lines = csv.split('\n');
      const firstLine = lines[0];
      const headers = firstLine.split(',').map(h => h.trim().replace(/"/g, ''));
      resolve(headers);
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// Validate file type and size
export function validateFile(file: File, type: 'csv' | 'xlsx', maxSizeMB: number = 10): string | null {
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `File size must be less than ${maxSizeMB}MB`;
  }

  if (type === 'csv' && !file.name.toLowerCase().endsWith('.csv')) {
    return 'Please upload a CSV file';
  }

  if (type === 'xlsx' && !file.name.toLowerCase().endsWith('.xlsx')) {
    return 'Please upload an XLSX file';
  }

  return null;
}

// Generate sample CSV content for bank data
export function generateSampleBankCSV(type: 'pass' | 'fail'): string {
  const baseInflows = type === 'pass' ? 1500000 : 800000;
  const baseOutflows = type === 'pass' ? 1200000 : 950000;
  
  const csv = ['Date,Description,Debit,Credit,Balance'];
  
  let balance = 500000;
  for (let i = 0; i < 30; i++) {
    const date = new Date(2024, 5, i + 1).toISOString().split('T')[0];
    const inflow = Math.round(baseInflows / 30 * (0.8 + Math.random() * 0.4));
    const outflow = Math.round(baseOutflows / 30 * (0.8 + Math.random() * 0.4));
    
    balance += inflow - outflow;
    
    csv.push(`${date},Sample Transaction ${i + 1},${outflow},${inflow},${balance}`);
  }
  
  return csv.join('\n');
}

// Generate sample XLSX content for GST data
export async function generateSampleGSTXLSX(type: 'pass' | 'fail'): Promise<ArrayBuffer> {
  const baseOutward = type === 'pass' ? 1400000 : 750000;
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('GST Data');
  
  // Add headers
  worksheet.addRow(['Month', 'Outward_Taxable', 'ITC', 'Tax_Payable']);
  
  // Add data rows
  for (let i = 0; i < 6; i++) {
    const month = new Date(2024, 5 - i, 1).toISOString().slice(0, 7);
    const outward = Math.round(baseOutward * (0.8 + Math.random() * 0.4));
    const itc = Math.round(outward * 0.15);
    const tax = Math.round(outward * 0.05);
    
    worksheet.addRow([month, outward, itc, tax]);
  }
  
  return await workbook.xlsx.writeBuffer();
}

// Generate sample XLSX content for P&L data
export async function generateSamplePLXLSX(type: 'pass' | 'fail'): Promise<ArrayBuffer> {
  const baseRevenue = type === 'pass' ? 1500000 : 800000;
  const baseOpex = type === 'pass' ? 900000 : 700000;
  const baseEMI = type === 'pass' ? 200000 : 300000;
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('P&L Data');
  
  // Add headers
  worksheet.addRow(['Month', 'Revenue', 'Operating_Expenses', 'Interest_Expense', 'EMI_Total', 'Cash_On_Hand']);
  
  // Add data rows
  for (let i = 0; i < 6; i++) {
    const month = new Date(2024, 5 - i, 1).toISOString().slice(0, 7);
    const revenue = Math.round(baseRevenue * (0.8 + Math.random() * 0.4));
    const opex = Math.round(baseOpex * (0.8 + Math.random() * 0.4));
    const emi = Math.round(baseEMI * (0.8 + Math.random() * 0.4));
    const interest = Math.round(emi * 0.15);
    const cash = Math.round((revenue - opex) * 0.3);
    
    worksheet.addRow([month, revenue, opex, interest, emi, cash]);
  }
  
  return await workbook.xlsx.writeBuffer();
}
