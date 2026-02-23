/**
 * Testes unitários — Preservation Engine
 * (computeMaxMonthlyWithdrawalPreservingRealPower)
 *
 * Cobertura:
 * 1. Caso base: retorno real positivo → saque > 0 e patrimônio real preservado.
 * 2. Retorno líquido < inflação → saque ≈ 0 (patrimônio real corrói de qualquer forma).
 * 3. Critério 'path' deve retornar valor ≤ critério 'end' (mais rígido).
 * 4. Alterar inflação/retorno muda o limite de forma consistente.
 * 5. Com saque encontrado, a simulação realmente preserva o real (verificação end-to-end).
 * 6. Horizonte maior reduz o saque máximo (mais anos = maior exigência).
 */
import { describe, it, expect } from 'vitest';
import { computeMaxMonthlyWithdrawalPreservingRealPower } from '../engine/preservation';

// ── Parâmetros base ────────────────────────────────────────────

const BASE_PARAMS = {
  P0: 1_000_000,
  r: 0.14,   // 14% a.a. bruto
  i: 0.05,   // 5% a.a. inflação
  t: 0.15,   // 15% IR
  feeAnual: 0.005, // 0.5% fee
  assets: [],
  events: [],
};

// Retorno líquido real estimado:
//   rLiq = 14% × 0.85 - 0.5% = 11.4%
//   rReal = (1.114 / 1.05) - 1 ≈ 6.1% a.a.
// Portanto deve haver saque positivo considerável.

// ── Testes ─────────────────────────────────────────────────────

describe('computeMaxMonthlyWithdrawalPreservingRealPower', () => {

  it('retorno real positivo: saque máximo deve ser > 0', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    expect(result.maxMonthlyWithdrawal).toBeGreaterThan(0);
  });

  it('com o saque encontrado, patrimônio real final ≥ P0 (end)', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    // O patrimônio real final deve ser ≥ P0 (com tolerância pequena pelo arredondamento)
    expect(result.diagnostics.finalRealWealth).toBeGreaterThanOrEqual(
      BASE_PARAMS.P0 * 0.999
    );
  });

  it('com o saque encontrado, patrimônio real mínimo ≥ P0 (path)', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'path', horizonYears: 30 },
    });
    expect(result.diagnostics.minRealWealth).toBeGreaterThanOrEqual(
      BASE_PARAMS.P0 * 0.999
    );
  });

  it('critério "path" deve retornar saque ≤ critério "end" (mais rígido)', () => {
    const end = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    const path = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'path', horizonYears: 30 },
    });
    expect(path.maxMonthlyWithdrawal).toBeLessThanOrEqual(end.maxMonthlyWithdrawal + 1);
  });

  it('retorno líquido < inflação → saque ≈ 0 (não é possível preservar)', () => {
    // retorno bruto 4%, IR 15%, fee 0.5% → líquido ≈ 3.4% < inflação 5%
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      P0: 1_000_000,
      r: 0.04,
      i: 0.05,
      t: 0.15,
      feeAnual: 0.005,
      assets: [],
      events: [],
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    // Saque deve ser muito pequeno (< 0.1% de P0 por mês) pois o real corrói mesmo sem saques
    expect(result.maxMonthlyWithdrawal).toBeLessThan(BASE_PARAMS.P0 * 0.001);
  });

  it('inflação maior → saque máximo menor', () => {
    const lowInfl = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      i: 0.03,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    const highInfl = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      i: 0.08,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    expect(lowInfl.maxMonthlyWithdrawal).toBeGreaterThan(highInfl.maxMonthlyWithdrawal);
  });

  it('retorno maior → saque máximo maior', () => {
    const lowReturn = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      r: 0.08,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    const highReturn = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      r: 0.18,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    expect(highReturn.maxMonthlyWithdrawal).toBeGreaterThan(lowReturn.maxMonthlyWithdrawal);
  });

  it('horizonte maior → saque máximo menor ou igual', () => {
    const short = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 10 },
    });
    const long = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 50 },
    });
    // Horizonte maior é mais exigente (mais tempo para preservar)
    expect(long.maxMonthlyWithdrawal).toBeLessThanOrEqual(short.maxMonthlyWithdrawal + 1);
  });

  it('diagnostics.realWealthPath tem length = horizonYears + 1 (inclui ano 0)', () => {
    const horizonYears = 20;
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears },
    });
    expect(result.diagnostics.realWealthPath.length).toBe(horizonYears + 1);
  });

  it('diagnostics.realWealthPath[0] = P0 (patrimônio no início)', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    expect(result.diagnostics.realWealthPath[0]).toBe(BASE_PARAMS.P0);
  });

  it('meta preservada: assumptionsSummary não está vazio', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower({
      ...BASE_PARAMS,
      preservationConfig: { rule: 'end', horizonYears: 30 },
    });
    expect(result.diagnostics.assumptionsSummary.length).toBeGreaterThan(0);
  });

  it('retorno e horizonte default (sem preservationConfig) funcionam', () => {
    const result = computeMaxMonthlyWithdrawalPreservingRealPower(BASE_PARAMS);
    expect(result.horizonYears).toBe(30);
    expect(result.rule).toBe('end');
    expect(result.maxMonthlyWithdrawal).toBeGreaterThanOrEqual(0);
  });
});
