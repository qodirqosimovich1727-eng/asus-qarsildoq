import { CURRENCIES, CurrencyDefinition } from '../constants/currencies';

/**
 * Formats a monetary amount with currency symbol and proper separators.
 */
export function formatCurrency(amount: number, currency: string = 'UZS'): string {
  const currencyDef: CurrencyDefinition | undefined = CURRENCIES[currency];
  if (!currencyDef) {
    return `${amount.toFixed(2)} ${currency}`;
  }

  const fixed = amount.toFixed(currencyDef.decimalPlaces);
  const [intPart, decPart] = fixed.split('.');

  // Add thousands separator
  const formatted = intPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    currencyDef.thousandsSeparator,
  );

  const result = decPart
    ? `${formatted}${currencyDef.decimalSeparator}${decPart}`
    : formatted;

  return `${result} ${currencyDef.symbol}`;
}

/**
 * Formats a date string or Date object to a specified format.
 * Supported formats: 'date', 'datetime', 'time', 'short', 'iso'
 */
export function formatDate(
  date: string | Date,
  format: 'date' | 'datetime' | 'time' | 'short' | 'iso' = 'date',
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';

  const pad = (n: number) => n.toString().padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());

  switch (format) {
    case 'date':
      return `${day}.${month}.${year}`;
    case 'datetime':
      return `${day}.${month}.${year} ${hours}:${minutes}`;
    case 'time':
      return `${hours}:${minutes}`;
    case 'short':
      return `${day}.${month}.${year.toString().slice(2)}`;
    case 'iso':
      return d.toISOString();
    default:
      return `${day}.${month}.${year}`;
  }
}

/**
 * Formats a phone number to a readable format.
 * Input: +998901234567 -> Output: +998 (90) 123-45-67
 */
export function formatPhone(phone: string): string {
  if (!phone) return '';
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.length === 13 && cleaned.startsWith('+998')) {
    const code = cleaned.slice(4, 6);
    const p1 = cleaned.slice(6, 9);
    const p2 = cleaned.slice(9, 11);
    const p3 = cleaned.slice(11, 13);
    return `+998 (${code}) ${p1}-${p2}-${p3}`;
  }
  return phone;
}

/**
 * Formats a number with specified decimal places and thousands separator.
 */
export function formatNumber(num: number, decimals: number = 0): string {
  const fixed = num.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decPart ? `${formatted}.${decPart}` : formatted;
}

/**
 * Formats a value as a percentage string.
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formats bytes into a human-readable file size string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Truncates a string to the specified length with ellipsis.
 */
export function truncate(str: string, length: number): string {
  if (!str || str.length <= length) return str || '';
  return str.slice(0, length - 3) + '...';
}
