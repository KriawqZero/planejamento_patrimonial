import { describe, it, expect } from 'vitest';
import { computeProjection, weightedReturn, weightedVolatility } from '../engine/compute';
import type { TimelineEvent, PortfolioAllocation } from '../types';

// ── computeProjection ─────────────────────────────────────────────

describe('computeProjection', () => {
  it('should return correct number of rows', () => {
    const result = computeProjection({
      P0: 1_000_000,
      r: 0.14,
      i: 0.05,
      t: 0.15,
      monthlySpend: 10_000,
      years: 20,
    });
    expect(result.rows.length).toBe(20);
    expect(result.brokeYear).toBeNull();
  });

  it('should detect broke year', () => {
    const result = computeProjection({
      P0: 100_000,
      r: 0.05,
      i: 0.05,
      t: 0.15,
      monthlySpend: 2_000, // gasto alto
      years: 20,
    });
    expect(result.brokeYear).not.toBeNull();
    expect(result.brokeYear!).toBeLessThan(20);
  });

  it('pOut should never go below 0', () => {
    const result = computeProjection({
      P0: 50_000,
      r: 0.05,
      i: 0.05,
      t: 0.15,
      monthlySpend: 5_000,
      years: 20,
    });
    for (const row of result.rows) {
      expect(row.pOut).toBeGreaterThanOrEqual(0);
      expect(row.pReal).toBeGreaterThanOrEqual(0);
    }
  });

  it('should respect feeAnual', () => {
    const noFee = computeProjection({ P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15, monthlySpend: 5_000, years: 5 });
    const withFee = computeProjection({ P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15, feeAnual: 0.01, monthlySpend: 5_000, years: 5 });
    // Com fee, patrimônio final deve ser menor
    expect(withFee.rows[4].pOut).toBeLessThan(noFee.rows[4].pOut);
    // Fee deve ser positivo
    expect(withFee.rows[0].fee).toBeGreaterThan(0);
  });

  it('should apply aporte event correctly', () => {
    const event: TimelineEvent = {
      id: 'ev1',
      date: `${new Date().getFullYear()}-06-15`,
      type: 'aporte',
      description: 'Aporte extra',
      value: 100_000,
    };
    const withEvent = computeProjection({
      P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15,
      monthlySpend: 5_000, years: 5,
      events: [event],
    });
    const withoutEvent = computeProjection({
      P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15,
      monthlySpend: 5_000, years: 5,
    });
    // O aporte deve fazer o patrimônio crescer mais
    expect(withEvent.rows[0].pOut).toBeGreaterThan(withoutEvent.rows[0].pOut);
  });

  it('should produce audit log when auditMode=true', () => {
    const result = computeProjection({
      P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15,
      monthlySpend: 10_000, years: 3, auditMode: true,
    });
    for (const row of result.rows) {
      expect(row.auditLog).toBeDefined();
      expect(row.auditLog!.length).toBeGreaterThan(0);
    }
  });

  it('monthlyIncome should be populated for year 1', () => {
    const result = computeProjection({
      P0: 1_000_000, r: 0.14, i: 0.05, t: 0.15,
      monthlySpend: 10_000, years: 5,
    });
    expect(result.monthlyIncome).toBeDefined();
    const mi = result.monthlyIncome!;
    expect(mi.brutaMensal).toBeGreaterThan(0);
    expect(mi.liquidaMensal).toBeLessThan(mi.brutaMensal);
    expect(mi.realMensal).toBeLessThan(mi.liquidaMensal);
  });
});

// ── Portfolio ─────────────────────────────────────────────────────

describe('weightedReturn', () => {
  it('should return correct weighted average', () => {
    const p: PortfolioAllocation = {
      rendaFixa: 50, acoes: 50, caixa: 0, exterior: 0,
      returnRendaFixa: 10, returnAcoes: 20, returnCaixa: 5, returnExterior: 8,
      volRendaFixa: 3, volAcoes: 20, volCaixa: 1, volExterior: 15,
    };
    const r = weightedReturn(p);
    // 50% * 10% + 50% * 20% = 15%
    expect(Math.abs(r * 100 - 15)).toBeLessThan(0.001);
  });

  it('should handle empty portfolio (total=0)', () => {
    const p: PortfolioAllocation = {
      rendaFixa: 0, acoes: 0, caixa: 0, exterior: 0,
      returnRendaFixa: 10, returnAcoes: 20, returnCaixa: 5, returnExterior: 8,
      volRendaFixa: 3, volAcoes: 20, volCaixa: 1, volExterior: 15,
    };
    expect(weightedReturn(p)).toBe(0);
  });
});

describe('weightedVolatility', () => {
  it('should be less than max individual volatility with diversification', () => {
    const p: PortfolioAllocation = {
      rendaFixa: 50, acoes: 50, caixa: 0, exterior: 0,
      returnRendaFixa: 10, returnAcoes: 20, returnCaixa: 5, returnExterior: 8,
      volRendaFixa: 5, volAcoes: 25, volCaixa: 1, volExterior: 15,
    };
    const vol = weightedVolatility(p) * 100;
    expect(vol).toBeGreaterThan(0);
    expect(vol).toBeLessThan(25); // menor que a maior volatilidade individual
  });
});
