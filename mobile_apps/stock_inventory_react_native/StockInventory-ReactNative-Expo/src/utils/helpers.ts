import { format, parseISO, startOfToday, startOfWeek, startOfMonth } from 'date-fns';

export const formatDate = (date: string | Date): string => {
  if (typeof date === 'string') {
    return format(parseISO(date), 'MMM dd, yyyy');
  }
  return format(date, 'MMM dd, yyyy');
};

export const formatDateTime = (date: string | Date): string => {
  if (typeof date === 'string') {
    return format(parseISO(date), 'MMM dd, yyyy HH:mm');
  }
  return format(date, 'MMM dd, yyyy HH:mm');
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
};

export const calculateMargin = (purchasePrice: number, sellingPrice: number): number => {
  if (purchasePrice === 0) return 0;
  return ((sellingPrice - purchasePrice) / purchasePrice) * 100;
};

export const calculateProfit = (purchasePrice: number, sellingPrice: number, quantity: number): number => {
  return (sellingPrice - purchasePrice) * quantity;
};

export const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const getStockStatus = (quantity: number, reorderLevel: number): 'low' | 'healthy' => {
  return quantity < reorderLevel ? 'low' : 'healthy';
};

export const isDateToday = (date: string | Date): boolean => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  const today = startOfToday();
  return format(parsedDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
};

export const isDateThisWeek = (date: string | Date): boolean => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  const weekStart = startOfWeek(new Date());
  return parsedDate >= weekStart;
};

export const isDateThisMonth = (date: string | Date): boolean => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  const monthStart = startOfMonth(new Date());
  return format(parsedDate, 'yyyy-MM') === format(monthStart, 'yyyy-MM');
};

export const sanitizeString = (str: string): string => {
  return str.trim().replace(/\s+/g, ' ');
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const debounce = (func: Function, wait: number): ((...args: any[]) => void) => {
  let timeout: NodeJS.Timeout;

  return (...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
