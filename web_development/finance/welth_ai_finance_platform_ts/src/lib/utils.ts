import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

export const getMonthYear = (date: Date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
  }).format(date);
};

export const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    "Salary": "bg-green-500",
    "Freelance": "bg-blue-500",
    "Rental": "bg-purple-500",
    "Shopping": "bg-pink-500",
    "Entertainment": "bg-yellow-500",
    "Travel": "bg-orange-500",
    "Food": "bg-red-500",
    "Utilities": "bg-indigo-500",
    "Other": "bg-gray-500",
  };
  return colors[category] || colors["Other"];
};

export const TRANSACTION_CATEGORIES = [
  "Rental",
  "Shopping",
  "Entertainment",
  "Travel",
  "Food",
  "Utilities",
  "Salary",
  "Freelance",
  "Other",
];
