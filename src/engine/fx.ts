/**
 * FX Module — conversão de moedas.
 * Modo: câmbio fixo por par (sem API externa).
 * Futuro: drift anual + volatilidade + choques.
 */
import type { Currency, FXConfig } from '../types';
import { DEFAULT_FX_RATES } from '../types';

export { DEFAULT_FX_RATES };

export type { Currency };

// ── Helpers ───────────────────────────────────────────────────────

/** Converte valor de uma moeda para BRL */
export function toBRL(value: number, from: Currency, config?: FXConfig): number {
  if (from === 'BRL') return value;
  const rates = config?.rates ?? DEFAULT_FX_RATES;
  const rate = rates[from] ?? DEFAULT_FX_RATES[from];
  return value * (rate ?? 1);
}

/** Converte valor de BRL para outra moeda */
export function fromBRL(valueBRL: number, to: Currency, config?: FXConfig): number {
  if (to === 'BRL') return valueBRL;
  const rates = config?.rates ?? DEFAULT_FX_RATES;
  const rate = rates[to] ?? DEFAULT_FX_RATES[to];
  return valueBRL / (rate ?? 1);
}

/** Converte entre quaisquer duas moedas (via BRL) */
export function convertCurrency(
  value: number,
  from: Currency,
  to: Currency,
  config?: FXConfig,
): number {
  if (from === to) return value;
  const brl = toBRL(value, from, config);
  return fromBRL(brl, to, config);
}

/** Retorna o rate de uma moeda em BRL */
export function getRate(currency: Currency, config?: FXConfig): number {
  if (currency === 'BRL') return 1;
  const rates = config?.rates ?? DEFAULT_FX_RATES;
  return rates[currency] ?? DEFAULT_FX_RATES[currency] ?? 1;
}

/** Formata valor em uma moeda específica */
export function formatCurrency(value: number, currency: Currency): string {
  const localeMap: Record<Currency, string> = {
    BRL: 'pt-BR',
    USD: 'en-US',
    EUR: 'de-DE',
    GBP: 'en-GB',
    CAD: 'en-CA',
  };
  return new Intl.NumberFormat(localeMap[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Símbolo da moeda */
export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BRL: 'R$',
  USD: 'US$',
  EUR: '€',
  GBP: '£',
  CAD: 'C$',
};

export const CURRENCY_LABELS: Record<Currency, string> = {
  BRL: 'Real Brasileiro (BRL)',
  USD: 'Dólar Americano (USD)',
  EUR: 'Euro (EUR)',
  GBP: 'Libra Esterlina (GBP)',
  CAD: 'Dólar Canadense (CAD)',
};

/** Cria um FXConfig padrão com BRL como base */
export function defaultFXConfig(base: Currency = 'BRL'): FXConfig {
  return {
    baseCurrency: base,
    rates: { ...DEFAULT_FX_RATES },
    ratesDate: new Date().toISOString().split('T')[0],
  };
}
