type CurrencyMapping = {
  [key: string]: {
    symbol: string;
    code: string;
    conversionRate: number; // Conversion rate from USD
  };
};

// Currency mapping with conversion rates (approximate)
const currencyMap: CurrencyMapping = {
  'USA': { symbol: '$', code: 'USD', conversionRate: 1 },
  'India': { symbol: '₹', code: 'INR', conversionRate: 83.08 },
  'UK': { symbol: '£', code: 'GBP', conversionRate: 0.79 },
  'EU': { symbol: '€', code: 'EUR', conversionRate: 0.92 },
  'Japan': { symbol: '¥', code: 'JPY', conversionRate: 151.13 },
  'Canada': { symbol: 'C$', code: 'CAD', conversionRate: 1.37 },
  'Australia': { symbol: 'A$', code: 'AUD', conversionRate: 1.52 },
  'China': { symbol: '¥', code: 'CNY', conversionRate: 7.23 },
  'Russia': { symbol: '₽', code: 'RUB', conversionRate: 92.64 },
  'UAE': { symbol: 'د.إ', code: 'AED', conversionRate: 3.67 },
};

// Default to rupees for all users who aren't logged in
const DEFAULT_CURRENCY = 'India';

/**
 * Get currency information based on user's country
 * @param country User's country
 * @returns Currency information (symbol, code, conversion rate)
 */
export function getCurrencyByCountry(country?: string | null): { symbol: string; code: string; conversionRate: number } {
  if (!country) {
    return currencyMap[DEFAULT_CURRENCY];
  }
  
  // Check for exact matches
  if (currencyMap[country]) {
    return currencyMap[country];
  }
  
  // Try to match with partial country names
  for (const [key, value] of Object.entries(currencyMap)) {
    if (country.includes(key) || key.includes(country)) {
      return value;
    }
  }
  
  // Default to rupees if no match found
  return currencyMap[DEFAULT_CURRENCY];
}

/**
 * Format a price in the user's local currency
 * @param price Price in USD
 * @param country User's country
 * @param options Formatter options
 * @returns Formatted price string with currency symbol
 */
export function formatPrice(
  price: number,
  country?: string | null,
  options: { showCode?: boolean; maximumFractionDigits?: number } = {}
): string {
  const { symbol, code, conversionRate } = getCurrencyByCountry(country);
  const convertedPrice = price * conversionRate;
  
  // Format with appropriate number of decimal places
  const formattedPrice = convertedPrice.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: options.maximumFractionDigits ?? 2,
  });
  
  return options.showCode
    ? `${symbol}${formattedPrice} ${code}`
    : `${symbol}${formattedPrice}`;
}