import { createContext, useCallback, useContext, useState } from 'react';
import {
  SUPPORTED_CURRENCIES,
  formatCurrencyFromPKR,
  getCurrencyMeta,
} from '../utils/currencies';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(
    () => localStorage.getItem('sahulat_currency') || 'PKR'
  );

  const setCurrency = useCallback((nextCode) => {
    const valid = getCurrencyMeta(nextCode).code;
    setCurrencyState(valid);
    localStorage.setItem('sahulat_currency', valid);
  }, []);

  const formatPrice = useCallback(
    (amountInPKR) => formatCurrencyFromPKR(amountInPKR, currency),
    [currency]
  );

  const currencyMeta = getCurrencyMeta(currency);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        currencyMeta,
        formatPrice,
        currencies: SUPPORTED_CURRENCIES,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used inside CurrencyProvider');
  }
  return ctx;
}
