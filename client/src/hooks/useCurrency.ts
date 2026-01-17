/**
 * Currency Hook
 * @author Tami
 * 
 * Manages currency selection and conversion with localStorage persistence
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { trpc } from '@/lib/trpc';

const CURRENCY_STORAGE_KEY = 'skysearch_currency';
const DEFAULT_CURRENCY = 'USD';

export function useCurrency() {
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(CURRENCY_STORAGE_KEY) || DEFAULT_CURRENCY;
    }
    return DEFAULT_CURRENCY;
  });

  // Fetch exchange rates
  const { data: exchangeRates, isLoading: ratesLoading } = trpc.currency.getExchangeRates.useQuery(
    undefined,
    {
      staleTime: 60 * 60 * 1000, // 1 hour
      refetchOnWindowFocus: false,
    }
  );

  // Fetch supported currencies
  const { data: supportedCurrencies } = trpc.currency.getSupportedCurrencies.useQuery();

  // Persist currency selection
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CURRENCY_STORAGE_KEY, selectedCurrency);
    }
  }, [selectedCurrency]);

  // Convert price from USD to selected currency
  const convertPrice = useCallback((priceInUSD: number): number => {
    if (!exchangeRates || selectedCurrency === 'USD') {
      return priceInUSD;
    }
    
    const rate = exchangeRates[selectedCurrency] || 1;
    return Math.round(priceInUSD * rate * 100) / 100;
  }, [exchangeRates, selectedCurrency]);

  // Convert price from any currency to selected currency
  const convertFromCurrency = useCallback((amount: number, fromCurrency: string): number => {
    if (!exchangeRates || fromCurrency === selectedCurrency) {
      return amount;
    }
    
    // Convert to USD first, then to target currency
    const fromRate = exchangeRates[fromCurrency] || 1;
    const toRate = exchangeRates[selectedCurrency] || 1;
    
    const usdAmount = amount / fromRate;
    return Math.round(usdAmount * toRate * 100) / 100;
  }, [exchangeRates, selectedCurrency]);

  // Get currency symbol
  const getCurrencySymbol = useCallback((code?: string): string => {
    const currencyCode = code || selectedCurrency;
    const currency = supportedCurrencies?.find(c => c.code === currencyCode);
    return currency?.symbol || currencyCode;
  }, [supportedCurrencies, selectedCurrency]);

  // Format price with currency symbol
  const formatPrice = useCallback((amount: number, fromCurrency: string = 'USD'): string => {
    const converted = fromCurrency === selectedCurrency 
      ? amount 
      : convertFromCurrency(amount, fromCurrency);
    
    const symbol = getCurrencySymbol();
    
    // Handle currencies that don't show decimals
    const noDecimalCurrencies = ['JPY', 'KRW'];
    const decimals = noDecimalCurrencies.includes(selectedCurrency) ? 0 : 2;
    
    const formatted = converted.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    
    return `${symbol}${formatted}`;
  }, [selectedCurrency, convertFromCurrency, getCurrencySymbol]);

  // Get current exchange rate for selected currency
  const currentRate = useMemo(() => {
    if (!exchangeRates) return 1;
    return exchangeRates[selectedCurrency] || 1;
  }, [exchangeRates, selectedCurrency]);

  return {
    selectedCurrency,
    setSelectedCurrency,
    convertPrice,
    convertFromCurrency,
    formatPrice,
    getCurrencySymbol,
    currentRate,
    exchangeRates,
    supportedCurrencies,
    isLoading: ratesLoading,
  };
}

export default useCurrency;
