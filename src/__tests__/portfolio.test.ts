/**
 * Testes para computePortfolioFromAllocation e integração com computeProjection.
 */
import { describe, it, expect } from 'vitest';
import { computePortfolioFromAllocation, computeProjection } from '../engine/compute';
import type { PortfolioAllocation } from '../types';

const BASE_PORTFOLIO: PortfolioAllocation = {
  rendaFixa: 40,
  acoes: 40,
  caixa: 10,
  exterior: 10,
  returnRendaFixa: 10,
  returnAcoes: 20,
  returnCaixa: 8,
  returnExterior: 12,
  volRendaFixa: 3,
  volAcoes: 20,
  volCaixa: 1,
  volExterior: 15,
  taxRendaFixa: 15,
  taxAcoes: 15,
  taxCaixa: 15,
  taxExterior: 15,
};

const PATRIMONIO = 1_000_000;

describe('computePortfolioFromAllocation', () => {
  it('retorna retorno bruto ponderado correto', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    // Retorno ponderado = 0.40*10 + 0.40*20 + 0.10*8 + 0.10*12 = 4+8+0.8+1.2 = 14% a.a.
    expect(result.portfolioReturnGrossAnnual).toBeCloseTo(0.14, 10);
  });

  it('calcula incomeGross por classe corretamente', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const rf = result.perClass.find((c) => c.assetClassId === 'rendaFixa')!;
    // 40% de 1M = 400k × 10% = 40k
    expect(rf.incomeGrossAnnual).toBeCloseTo(40_000, 0);
  });

  it('calcula IR por classe corretamente', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const acoes = result.perClass.find((c) => c.assetClassId === 'acoes')!;
    // 40% × 1M × 20% = 80k bruto; IR 15% = 12k
    expect(acoes.incomeGrossAnnual).toBeCloseTo(80_000, 0);
    expect(acoes.taxPaidAnnual).toBeCloseTo(12_000, 0);
    expect(acoes.incomeNetAnnual).toBeCloseTo(68_000, 0);
  });

  it('alíquotas de IR diferentes por classe mudam o resultado', () => {
    const portfolioComIRMisto: PortfolioAllocation = {
      ...BASE_PORTFOLIO,
      taxRendaFixa: 22, // mais pesado
      taxAcoes: 10,     // mais leve
    };
    const r1 = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const r2 = computePortfolioFromAllocation(portfolioComIRMisto, PATRIMONIO);

    // Retorno bruto deve ser igual
    expect(r1.portfolioReturnGrossAnnual).toBeCloseTo(r2.portfolioReturnGrossAnnual, 10);

    // Mas IR efetivo e líquido diferem
    expect(r2.effectiveTaxRate).not.toBeCloseTo(r1.effectiveTaxRate, 3);
    expect(r2.totalTaxPaid).not.toBeCloseTo(r1.totalTaxPaid, 0);
  });

  it('totalIncomeNet = totalIncomeGross - totalTaxPaid - totalFeesPaid', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const expected = result.totalIncomeGross - result.totalTaxPaid - result.totalFeesPaid;
    expect(result.totalIncomeNet).toBeCloseTo(expected, 2);
  });

  it('totalIncomeNet equals soma de incomeNetAnnual por classe', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const somaClasses = result.perClass.reduce((s, c) => s + c.incomeNetAnnual, 0);
    expect(result.totalIncomeNet).toBeCloseTo(somaClasses, 1);
  });

  it('portfolioReturnNetAnnual = totalIncomeNet / patrimonio', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    expect(result.portfolioReturnNetAnnual).toBeCloseTo(result.totalIncomeNet / PATRIMONIO, 10);
  });

  it('portfolioShareIncome soma 1 (100%) nas classes com incomeGross > 0', () => {
    const result = computePortfolioFromAllocation(BASE_PORTFOLIO, PATRIMONIO);
    const soma = result.perClass.reduce((s, c) => s + c.portfolioShareIncome, 0);
    expect(soma).toBeCloseTo(1, 10);
  });

  it('fee por classe é deduzido corretamente', () => {
    const portfolioComFee: PortfolioAllocation = {
      ...BASE_PORTFOLIO,
      feeRendaFixa: 1, // 1% a.a.
      feeAcoes: 0.5,   // 0.5% a.a.
    };
    const result = computePortfolioFromAllocation(portfolioComFee, PATRIMONIO);
    const rf = result.perClass.find((c) => c.assetClassId === 'rendaFixa')!;
    // fee = 400k × 1% = 4k
    expect(rf.feesPaidAnnual).toBeCloseTo(4_000, 0);
    // incomeNet = 40k - (40k×15%) - 4k = 40k - 6k - 4k = 30k
    expect(rf.incomeNetAnnual).toBeCloseTo(30_000, 0);
  });
});

describe('integração: computeProjection com portfolio ativo', () => {
  it('usa retorno ponderado como fonte única quando portfolio ativo', () => {
    const resultComPortfolio = computeProjection({
      P0: PATRIMONIO,
      r: 0.08, // valor manual que deve ser ignorado
      i: 0.05,
      t: 0.20, // valor manual que deve ser ignorado
      monthlySpend: 0,
      years: 1,
      portfolio: BASE_PORTFOLIO,
    });

    const resultManual = computeProjection({
      P0: PATRIMONIO,
      r: 0.14, // retorno ponderado correto (14%)
      i: 0.05,
      t: 0.15,
      monthlySpend: 0,
      years: 1,
    });

    const row1Portfolio = resultComPortfolio.rows[0];
    const row1Manual    = resultManual.rows[0];

    // Retorno bruto deve bater (14% × 1M = 140k)
    expect(row1Portfolio.rBruto).toBeCloseTo(row1Manual.rBruto, -2);
    // portfolioResult deve estar presente
    expect(resultComPortfolio.portfolioResult).toBeDefined();
    expect(resultComPortfolio.portfolioResult?.perClass.length).toBe(4);
  });

  it('IR efetivo por classe diferente do IR global manual', () => {
    const portfolioMisto: PortfolioAllocation = {
      ...BASE_PORTFOLIO,
      taxRendaFixa: 10,
      taxAcoes: 20,
      taxCaixa: 15,
      taxExterior: 15,
    };
    const result = computeProjection({
      P0: PATRIMONIO,
      r: 0.08,
      i: 0.05,
      t: 0.15, // IR manual global (deve ser ignorado quando portfolio ativo)
      monthlySpend: 0,
      years: 1,
      portfolio: portfolioMisto,
    });

    const pr = result.portfolioResult!;
    // IR efetivo não deve ser exatamente 15% porque as alíquotas por classe são mistas
    // (10%, 20%, 15%, 15%) com pesos diferentes
    expect(pr.effectiveTaxRate).not.toBeCloseTo(0.15, 3);
    // IR efetivo = soma(incomeGross_i × tax_i) / totalIncomeGross
    const computed = pr.perClass.reduce((s, c) => s + c.taxPaidAnnual, 0) / pr.totalIncomeGross;
    expect(pr.effectiveTaxRate).toBeCloseTo(computed, 10);
  });

  it('dashboard exibe retorno calculado = retorno ponderado', () => {
    const result = computeProjection({
      P0: PATRIMONIO,
      r: 0.05, // ignorado
      i: 0.05,
      t: 0.15,
      monthlySpend: 0,
      years: 1,
      portfolio: BASE_PORTFOLIO,
    });

    const pr = result.portfolioResult!;
    // Retorno bruto do row1 / patrimônio ≈ portfolioReturnGrossAnnual
    const row1ReturnRate = result.rows[0].rBruto / PATRIMONIO;
    expect(row1ReturnRate).toBeCloseTo(pr.portfolioReturnGrossAnnual, 8);
  });
});
