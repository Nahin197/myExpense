"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  getStoredCurrency,
  setStoredCurrency,
  formatCurrencyWithSymbol,
  getCurrencyDetails,
} from "@/lib/currencies";

const CurrencyContext = createContext({
  currency: DEFAULT_CURRENCY,
  currencySymbol: "৳",
  currencyDetails: CURRENCIES[0],
  currencies: CURRENCIES,
  setCurrency: () => {},
  formatCurrency: (amount) => `৳${amount}`,
  mounted: false,
});

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(DEFAULT_CURRENCY);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = getStoredCurrency();
    if (stored) {
      setCurrencyState(stored);
    }

    const handleStorageChange = () => {
      const updated = getStoredCurrency();
      if (updated) setCurrencyState(updated);
    };

    window.addEventListener("spendwise-currency-change", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("spendwise-currency-change", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const setCurrency = (newCode) => {
    setCurrencyState(newCode);
    setStoredCurrency(newCode);
  };

  const details = getCurrencyDetails(currency);

  const formatCurr = (amount) => {
    return formatCurrencyWithSymbol(amount, currency);
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        currencySymbol: details.symbol,
        currencyDetails: details,
        currencies: CURRENCIES,
        setCurrency,
        formatCurrency: formatCurr,
        mounted,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
