export interface CurrencyDefinition {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  thousandsSeparator: string;
  decimalSeparator: string;
}

export const CURRENCIES: Record<string, CurrencyDefinition> = {
  UZS: {
    code: 'UZS',
    name: 'Uzbekistani Som',
    symbol: "so'm",
    decimalPlaces: 0,
    thousandsSeparator: ' ',
    decimalSeparator: ',',
  },
  USD: {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    decimalPlaces: 2,
    thousandsSeparator: ',',
    decimalSeparator: '.',
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '\u20AC',
    decimalPlaces: 2,
    thousandsSeparator: '.',
    decimalSeparator: ',',
  },
  RUB: {
    code: 'RUB',
    name: 'Russian Ruble',
    symbol: '\u20BD',
    decimalPlaces: 2,
    thousandsSeparator: ' ',
    decimalSeparator: ',',
  },
};

export const DEFAULT_CURRENCY = 'UZS';

export const SUPPORTED_CURRENCIES = Object.keys(CURRENCIES);
