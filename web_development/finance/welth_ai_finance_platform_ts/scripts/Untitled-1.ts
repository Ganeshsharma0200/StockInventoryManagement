import { Transaction } from '@/types'; // ensure the Transaction type is imported
import { exportFinancialSummaryToExcel } from '@/utils/excel'; // adjust the import path as necessary
import { accounts } from '@/data/accounts'; // adjust the import path as necessary

const transactionsData: Transaction[] = [
  {
    id: '1',
    description: 'Grocery',
    category: 'Food',
    amount: 50,
    date: '2025-12-17',
    type: 'expense', // must be "expense" | "income"
    accountId: 'a1',
    accountName: 'Checking',
  },
  {
    id: '2',
    description: 'Salary',
    category: 'Income',
    amount: 2000,
    date: '2025-12-15',
    type: 'income',
    accountId: 'a2',
    accountName: 'Savings',
  },
  // ...existing code...
];

exportFinancialSummaryToExcel(transactionsData, accounts, `financial-summary-${new Date().toISOString().split('T')[0]}.xlsx`);