import { describe, it, expect } from 'vitest';
import { runMonteCarlo } from '../engine/monteCarlo';

describe('runMonteCarlo', () => {
  it('should return arrays of correct length', () => {
    const r = runMonteCarlo({
      P0: 1_000_000, r: 0.10, vol: 0.15, t: 0.15,
      feeAnual: 0, monthlySpend: 5_000, years: 10, simulacoes: 100,
    });
    expect(r.p5).toHaveLength(10);
    expect(r.p50).toHaveLength(10);
    expect(r.p95).toHaveLength(10);
  });

  it('P5 <= P50 <= P95 for all years', () => {
    const r = runMonteCarlo({
      P0: 1_000_000, r: 0.10, vol: 0.15, t: 0.15,
      feeAnual: 0, monthlySpend: 5_000, years: 10, simulacoes: 200,
    });
    for (let i = 0; i < 10; i++) {
      expect(r.p5[i]).toBeLessThanOrEqual(r.p50[i] + 1); // tolerância numérica
      expect(r.p50[i]).toBeLessThanOrEqual(r.p95[i] + 1);
    }
  });

  it('probManteve should be 0-100', () => {
    const r = runMonteCarlo({
      P0: 1_000_000, r: 0.10, vol: 0.15, t: 0.15,
      feeAnual: 0, monthlySpend: 5_000, years: 10, simulacoes: 100,
    });
    expect(r.probManteve).toBeGreaterThanOrEqual(0);
    expect(r.probManteve).toBeLessThanOrEqual(100);
  });

  it('caps at 1000 simulations', () => {
    const r = runMonteCarlo({
      P0: 1_000_000, r: 0.10, vol: 0.15, t: 0.15,
      feeAnual: 0, monthlySpend: 5_000, years: 5, simulacoes: 9999,
    });
    expect(r.finalValues).toHaveLength(1000);
  });

  it('high spend should result in low probManteve', () => {
    const r = runMonteCarlo({
      P0: 100_000, r: 0.05, vol: 0.20, t: 0.15,
      feeAnual: 0, monthlySpend: 3_000,
      years: 10, simulacoes: 200,
    });
    expect(r.probManteve).toBeLessThan(50);
  });
});
