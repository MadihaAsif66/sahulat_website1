export const SUPPORTED_CURRENCIES = [
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'PKR', rateFromPKR: 1, decimals: 0 },
  { code: 'USD', name: 'US Dollar', symbol: '$', rateFromPKR: 0.0036, decimals: 2 },
  { code: 'GBP', name: 'British Pound', symbol: '£', rateFromPKR: 0.0028, decimals: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', rateFromPKR: 0.0033, decimals: 2 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', rateFromPKR: 0.0132, decimals: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', rateFromPKR: 0.0135, decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rateFromPKR: 0.005, decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rateFromPKR: 0.0055, decimals: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QAR', rateFromPKR: 0.0131, decimals: 2 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KWD', rateFromPKR: 0.0011, decimals: 2 },
  { code: 'OMR', name: 'Omani Rial', symbol: 'OMR', rateFromPKR: 0.0014, decimals: 2 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BHD', rateFromPKR: 0.0014, decimals: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rateFromPKR: 0.303, decimals: 0 },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', rateFromPKR: 0.43, decimals: 0 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', rateFromPKR: 0.026, decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rateFromPKR: 0.54, decimals: 0 },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', rateFromPKR: 0.125, decimals: 2 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', rateFromPKR: 0.016, decimals: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', rateFromPKR: 0.0048, decimals: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', rateFromPKR: 0.0032, decimals: 2 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', rateFromPKR: 0.0061, decimals: 2 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', rateFromPKR: 0.065, decimals: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', rateFromPKR: 0.039, decimals: 2 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', rateFromPKR: 0.04, decimals: 2 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', rateFromPKR: 0.025, decimals: 2 },
];

export function getCurrencyMeta(code) {
  return (
    SUPPORTED_CURRENCIES.find((c) => c.code === code) || SUPPORTED_CURRENCIES[0]
  );
}

export function formatCurrencyFromPKR(amountInPKR, currencyCode = 'PKR') {
  const numericPKR = Number(amountInPKR || 0);
  const meta = getCurrencyMeta(currencyCode);

  if (meta.code === 'PKR') {
    return `PKR ${Math.round(numericPKR).toLocaleString('en-PK')}`;
  }

  const converted = numericPKR * meta.rateFromPKR;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(converted);
  } catch {
    return `${meta.symbol} ${converted.toFixed(meta.decimals)}`;
  }
}
