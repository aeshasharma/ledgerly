export const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'];

export const CURRENCY_META = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
};

export const FX_RATES_FROM_USD = {
  USD: 1,
  INR: 84.5,
  EUR: 0.92,
  GBP: 0.79,
};

export function getCurrencySymbol(currency = 'USD') {
  return CURRENCY_META[currency]?.symbol || '$';
}

export function convertCurrency(amount, fromCurrency = 'USD', toCurrency = 'USD') {
  const num = Number(amount) || 0;
  if (fromCurrency === toCurrency) return num;
  const fromRate = FX_RATES_FROM_USD[fromCurrency] || 1;
  const toRate = FX_RATES_FROM_USD[toCurrency] || 1;
  return Number(((num / fromRate) * toRate).toFixed(2));
}

export function formatCurrency(amount, currency = 'USD') {
  const symbol = getCurrencySymbol(currency);
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${num < 0 ? '-' : ''}${symbol}${formatted}`;
}
