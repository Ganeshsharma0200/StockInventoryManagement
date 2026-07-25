import * as XLSX from 'xlsx';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: Date | string;
  type: 'income' | 'expense';
  category: string;
  accountId: string;
  accountName?: string;
}

export interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  income?: number;
  expense?: number;
}

/**
 * Export transactions to Excel file
 */
export const exportTransactionsToExcel = (transactions: Transaction[], filename = 'transactions.xlsx') => {
  const data = transactions.map(t => ({
    'Date': typeof t.date === 'string' ? t.date : new Date(t.date).toLocaleDateString(),
    'Description': t.description,
    'Category': t.category,
    'Amount': t.amount,
    'Type': t.type.toUpperCase(),
    'Account': t.accountName || t.accountId,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 }, // Date
    { wch: 25 }, // Description
    { wch: 15 }, // Category
    { wch: 12 }, // Amount
    { wch: 10 }, // Type
    { wch: 15 }, // Account
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
  XLSX.writeFile(workbook, filename);
};

/**
 * Export accounts to Excel file
 */
export const exportAccountsToExcel = (accounts: Account[], filename = 'accounts.xlsx') => {
  const data = accounts.map(a => ({
    'Account Name': a.name,
    'Type': a.type,
    'Balance': a.balance,
    'Total Income': a.income || 0,
    'Total Expense': a.expense || 0,
    'Net': (a.income || 0) - (a.expense || 0),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  worksheet['!cols'] = [
    { wch: 20 }, // Account Name
    { wch: 12 }, // Type
    { wch: 12 }, // Balance
    { wch: 12 }, // Total Income
    { wch: 12 }, // Total Expense
    { wch: 12 }, // Net
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Accounts');
  XLSX.writeFile(workbook, filename);
};

/**
 * Export comprehensive financial summary to Excel with multiple sheets
 */
export const exportFinancialSummaryToExcel = (
  transactions: Transaction[],
  accounts: Account[],
  filename = 'financial-summary.xlsx'
) => {
  const workbook = XLSX.utils.book_new();

  // Transactions Sheet
  const transactionData = transactions.map(t => ({
    'Date': typeof t.date === 'string' ? t.date : new Date(t.date).toLocaleDateString(),
    'Description': t.description,
    'Category': t.category,
    'Amount': t.amount,
    'Type': t.type.toUpperCase(),
    'Account': t.accountName || t.accountId,
  }));

  const transactionSheet = XLSX.utils.json_to_sheet(transactionData);
  transactionSheet['!cols'] = [
    { wch: 12 },
    { wch: 25 },
    { wch: 15 },
    { wch: 12 },
    { wch: 10 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, transactionSheet, 'Transactions');

  // Accounts Sheet
  const accountData = accounts.map(a => ({
    'Account Name': a.name,
    'Type': a.type,
    'Balance': a.balance,
    'Total Income': a.income || 0,
    'Total Expense': a.expense || 0,
    'Net': (a.income || 0) - (a.expense || 0),
  }));

  const accountSheet = XLSX.utils.json_to_sheet(accountData);
  accountSheet['!cols'] = [
    { wch: 20 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(workbook, accountSheet, 'Accounts');

  // Summary Sheet
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const summaryData = [
    { 'Metric': 'Total Income', 'Value': totalIncome },
    { 'Metric': 'Total Expense', 'Value': totalExpense },
    { 'Metric': 'Net Profit/Loss', 'Value': totalIncome - totalExpense },
    { 'Metric': 'Total Accounts', 'Value': accounts.length },
    { 'Metric': 'Total Transactions', 'Value': transactions.length },
    { 'Metric': 'Total Assets', 'Value': accounts.reduce((sum, a) => sum + a.balance, 0) },
  ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  summarySheet['!cols'] = [
    { wch: 20 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  XLSX.writeFile(workbook, filename);
};

/**
 * Export data as CSV (simpler alternative)
 */
export const exportToCSV = (data: any[], filename = 'export.csv') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.setAttribute('href', URL.createObjectURL(blob));
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
