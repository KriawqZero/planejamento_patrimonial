/**
 * Calculation Engine — módulo puro (sem dependência de React).
 * Todas as funções são determinísticas: mesmos inputs → mesmos outputs.
 */
import type {
  ProjectionResult,
  YearRow,
  AuditEntry,
  AssetItem,
  TimelineEvent,
  PortfolioAllocation,
  PortfolioComputedResult,
  PortfolioClassResult,
  SafeWithdrawalConfig,
  MonthlyIncomeResult,
} from '../types';

// ── Helpers ───────────────────────────────────────────────────────

export function isoYearOf(dateStr: string): number {
  return new Date(dateStr).getFullYear();
}

/** Retorno ponderado da carteira a partir de PortfolioAllocation */
export function weightedReturn(p: PortfolioAllocation): number {
  const total = p.rendaFixa + p.acoes + p.caixa + p.exterior;
  if (total <= 0) return 0;
  return (
    (p.rendaFixa * p.returnRendaFixa +
      p.acoes * p.returnAcoes +
      p.caixa * p.returnCaixa +
      p.exterior * p.returnExterior) /
    total /
    100
  );
}

/** Volatilidade ponderada (correlação 0 assumida — documentado) */
export function weightedVolatility(p: PortfolioAllocation): number {
  const total = p.rendaFixa + p.acoes + p.caixa + p.exterior;
  if (total <= 0) return 0;
  const wR = p.rendaFixa / total / 100;
  const wA = p.acoes / total / 100;
  const wC = p.caixa / total / 100;
  const wE = p.exterior / total / 100;
  // variância (assumindo correlação 0 entre classes)
  const variance =
    (wR * p.volRendaFixa) ** 2 +
    (wA * p.volAcoes) ** 2 +
    (wC * p.volCaixa) ** 2 +
    (wE * p.volExterior) ** 2;
  return Math.sqrt(variance);
}

// ── Portfolio por classe ───────────────────────────────────────────

const CLASS_DEFS = [
  { id: 'rendaFixa', label: 'Renda Fixa',
    weightKey: 'rendaFixa' as const, returnKey: 'returnRendaFixa' as const,
    volKey: 'volRendaFixa' as const, taxKey: 'taxRendaFixa' as const, feeKey: 'feeRendaFixa' as const },
  { id: 'acoes', label: 'Ações',
    weightKey: 'acoes' as const, returnKey: 'returnAcoes' as const,
    volKey: 'volAcoes' as const, taxKey: 'taxAcoes' as const, feeKey: 'feeAcoes' as const },
  { id: 'caixa', label: 'Caixa',
    weightKey: 'caixa' as const, returnKey: 'returnCaixa' as const,
    volKey: 'volCaixa' as const, taxKey: 'taxCaixa' as const, feeKey: 'feeCaixa' as const },
  { id: 'exterior', label: 'Exterior',
    weightKey: 'exterior' as const, returnKey: 'returnExterior' as const,
    volKey: 'volExterior' as const, taxKey: 'taxExterior' as const, feeKey: 'feeExterior' as const },
] as const;

const DEFAULT_CLASS_TAX = 15;  // 15% fallback por classe

/**
 * Calcula o resultado da carteira por classe a partir da alocação.
 * Retorna retorno bruto/líquido ponderado, IR efetivo e breakdown por classe.
 *
 * @param portfolio  - configuração de alocação
 * @param patrimonio - patrimônio de referência para cálculo de valores absolutos
 * @param globalFeeRate - fee global (decimal, default 0) — usado se não houver fee por classe
 */
export function computePortfolioFromAllocation(
  portfolio: PortfolioAllocation,
  patrimonio: number,
  globalFeeRate = 0,
): PortfolioComputedResult {
  const totalPct = CLASS_DEFS.reduce((s, c) => s + portfolio[c.weightKey], 0);
  const denom = totalPct > 0 ? totalPct : 100;

  const perClass: PortfolioClassResult[] = CLASS_DEFS.map((c) => {
    const weightPct = portfolio[c.weightKey];           // ex: 40
    const weight = weightPct / denom;                   // ex: 0.40 normalizado
    const returnGrossPct = portfolio[c.returnKey];      // ex: 12 → 12%
    const returnGross = returnGrossPct / 100;           // decimal

    const taxPct = portfolio[c.taxKey] ?? DEFAULT_CLASS_TAX;
    const taxRate = taxPct / 100;                       // decimal

    const feePct = portfolio[c.feeKey];
    const feeRate = feePct !== undefined ? feePct / 100 : globalFeeRate;

    const allocatedPatrimonio = patrimonio * weight;    // patrimônio alocado na classe
    const incomeGrossAnnual = allocatedPatrimonio * returnGross;
    const taxPaidAnnual = incomeGrossAnnual * taxRate;
    const feesPaidAnnual = allocatedPatrimonio * feeRate;
    const incomeNetAnnual = incomeGrossAnnual - taxPaidAnnual - feesPaidAnnual;

    const returnNetDecimal = weight > 0 ? incomeNetAnnual / (patrimonio * weight) : 0;

    return {
      assetClassId: c.id,
      label: c.label,
      weight,
      returnAnnualGross: returnGross,
      returnAnnualNet: returnNetDecimal,
      incomeTaxRate: taxRate,
      feeRate,
      incomeGrossAnnual,
      taxPaidAnnual,
      feesPaidAnnual,
      incomeNetAnnual,
      portfolioShareIncome: 0, // preenchido abaixo
    };
  });

  const totalIncomeGross = perClass.reduce((s, c) => s + c.incomeGrossAnnual, 0);
  const totalTaxPaid     = perClass.reduce((s, c) => s + c.taxPaidAnnual, 0);
  const totalFeesPaid    = perClass.reduce((s, c) => s + c.feesPaidAnnual, 0);
  const totalIncomeNet   = perClass.reduce((s, c) => s + c.incomeNetAnnual, 0);

  // Preencher portfolioShareIncome
  for (const cls of perClass) {
    cls.portfolioShareIncome = totalIncomeGross > 0
      ? cls.incomeGrossAnnual / totalIncomeGross
      : 0;
  }

  const portfolioReturnGrossAnnual = patrimonio > 0 ? totalIncomeGross / patrimonio : 0;
  const portfolioReturnNetAnnual   = patrimonio > 0 ? totalIncomeNet   / patrimonio : 0;
  const effectiveTaxRate  = totalIncomeGross > 0 ? totalTaxPaid  / totalIncomeGross : 0;
  const effectiveFeeRate  = patrimonio > 0       ? totalFeesPaid / patrimonio       : 0;

  return {
    portfolioReturnGrossAnnual,
    portfolioReturnNetAnnual,
    effectiveTaxRate,
    effectiveFeeRate,
    totalIncomeGross,
    totalTaxPaid,
    totalFeesPaid,
    totalIncomeNet,
    perClass,
  };
}

/** OPEX anual total dos ativos */
export function totalAssetOpex(assets: AssetItem[], year: number, baseYear: number): number {
  return assets.reduce((sum, a) => {
    const acqYear = a.capexDate ? isoYearOf(a.capexDate) : baseYear;
    if (year < acqYear) return sum;
    return sum + a.opexAnual + (a.opexVariavel ?? 0);
  }, 0);
}

/** Aplica eventos do ano ao patrimônio. Retorna ajuste de patrimônio e gasto */
export function applyEvents(
  events: TimelineEvent[],
  year: number,
  baseYear: number,
  currentR: number,
): { patrimonioAjuste: number; gastoExtra: number; retornoOverride: number | null } {
  let patrimonioAjuste = 0;
  let gastoExtra = 0;
  let retornoOverride: number | null = null;

  for (const ev of events) {
    const evYear = isoYearOf(ev.date) - baseYear + 1;
    if (evYear !== year) continue;

    switch (ev.type) {
      case 'aporte':
        patrimonioAjuste += ev.value ?? 0;
        break;
      case 'retirada':
        patrimonioAjuste -= ev.value ?? 0;
        break;
      case 'mudanca_gasto':
        gastoExtra += (ev.value ?? 0) * 12; // valor mensal → anual
        break;
      case 'choque_retorno':
        // valor representa choque percentual aditivo (ex: -20 = retorno cai 20pp)
        retornoOverride = currentR + (ev.value ?? 0) / 100;
        break;
      case 'fee_extra':
        gastoExtra += ev.value ?? 0;
        break;
      default:
        break;
    }
  }

  return { patrimonioAjuste, gastoExtra, retornoOverride };
}

// ── Saque seguro ──────────────────────────────────────────────────

export function calcSafeWithdrawal(
  patrimonio: number,
  config: SafeWithdrawalConfig,
  prevWithdrawal?: number,
  drawdownPct?: number, // % queda do pico, 0-100
): number {
  const base = patrimonio * (config.percentualAnual / 100);

  if (config.mode === 'percentual_fixo' || !config.guardrailsEnabled) {
    return base;
  }

  // Guardrails: ajusta em relação ao saque anterior
  if (prevWithdrawal === undefined) return base;

  const guardrailMin = config.guardrailMin ?? 10;
  const guardrailMax = config.guardrailMax ?? 5;

  const inDrawdown = (drawdownPct ?? 0) > 10;
  if (inDrawdown) {
    // Reduz pelo mínimo configurado
    return prevWithdrawal * (1 - guardrailMin / 100);
  }
  // Limita aumento por inflação aprox (usa guardrailMax)
  const maxIncrease = prevWithdrawal * (1 + guardrailMax / 100);
  return Math.min(base, maxIncrease);
}

// ── Engine principal ──────────────────────────────────────────────

export interface ComputeParams {
  P0: number;
  r: number;         // retorno anual decimal
  i: number;         // inflação anual decimal
  t: number;         // alíquota imposto decimal
  feeAnual?: number; // taxa adm/custódia decimal
  monthlySpend: number;
  years: number;
  assets?: AssetItem[];
  events?: TimelineEvent[];
  portfolio?: PortfolioAllocation;
  safeWithdrawal?: SafeWithdrawalConfig;
  baseYear?: number; // ano-calendário do ano 1 (default: current year)
  auditMode?: boolean;
}

export function computeProjection(params: ComputeParams): ProjectionResult {
  const {
    P0,
    r: rBase,
    i,
    t,
    feeAnual = 0,
    monthlySpend,
    years,
    assets = [],
    events = [],
    portfolio,
    safeWithdrawal,
    baseYear = new Date().getFullYear(),
    auditMode = false,
  } = params;

  // Quando portfolio ativo: usa retorno bruto e IR efetivo calculados por classe
  let portfolioResult: import('../types').PortfolioComputedResult | undefined;
  let rEffBase: number;
  let tEff: number;
  let feeEff: number;

  if (portfolio) {
    portfolioResult = computePortfolioFromAllocation(portfolio, P0, feeAnual);
    rEffBase = portfolioResult.portfolioReturnGrossAnnual;
    tEff     = portfolioResult.effectiveTaxRate;
    feeEff   = portfolioResult.effectiveFeeRate;
  } else {
    rEffBase = rBase;
    tEff     = t;
    feeEff   = feeAnual;
  }

  const G = monthlySpend * 12;
  const rows: YearRow[] = [];
  let pPrev = P0;
  let brokeYear: number | null = null;
  let peakWealth = P0;
  let prevSafeW: number | undefined;

  for (let k = 1; k <= years; k++) {
    const pIn = pPrev;

    // Eventos do ano
    const { patrimonioAjuste, gastoExtra, retornoOverride } = applyEvents(
      events,
      k,
      baseYear,
      rEffBase,
    );
    const rEff = retornoOverride ?? rEffBase;

    // OPEX de ativos
    const assetOpex = totalAssetOpex(assets, k + baseYear - 1, baseYear);

    // Rendimentos
    const rBruto = pIn * rEff;
    const ir = rBruto * tEff;
    const feeAbs = pIn * feeEff;
    const rLiq = rBruto - ir - feeAbs;

    // Gasto total (base + extras + opex)
    const gastoTotal = G + gastoExtra + assetOpex;

    // Patrimônio final (após ajustes de eventos)
    const pOut = pIn + rLiq - gastoTotal + patrimonioAjuste;

    // Patrimônio real (poder de compra)
    const pReal = pOut / Math.pow(1 + i, k);

    // Saque seguro
    let safeW: number | undefined;
    if (safeWithdrawal) {
      const drawdownPct = peakWealth > 0 ? ((peakWealth - pOut) / peakWealth) * 100 : 0;
      safeW = calcSafeWithdrawal(pOut, safeWithdrawal, prevSafeW, drawdownPct);
      prevSafeW = safeW;
    }
    peakWealth = Math.max(peakWealth, pOut);

    // Audit log (apenas se solicitado — custo zero em produção)
    let auditLog: AuditEntry[] | undefined;
    if (auditMode) {
      const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
      const fmtPct = (v: number) => `${(v * 100).toFixed(2)}%`;
      auditLog = [
        { label: 'Patrimônio inicial', output: fmt(pIn) },
        { label: 'Retorno nominal (r)', input: fmtPct(rEff), output: fmt(rBruto) },
        { label: 'Imposto de renda', input: `${fmtPct(tEff)}${portfolio ? ' (ef. por classe)' : ''}`, output: `-${fmt(ir)}` },
        feeEff > 0 ? { label: 'Taxa adm/custódia', input: fmtPct(feeEff), output: `-${fmt(feeAbs)}` } : null,
        { label: 'Rendimento líquido', output: fmt(rLiq) },
        { label: 'Gasto anual base', output: `-${fmt(G)}` },
        assetOpex > 0 ? { label: 'OPEX ativos', output: `-${fmt(assetOpex)}` } : null,
        gastoExtra !== 0 ? { label: 'Ajuste evento (gasto)', output: `${gastoExtra >= 0 ? '+' : ''}${fmt(gastoExtra)}` } : null,
        patrimonioAjuste !== 0 ? { label: 'Ajuste evento (patrimônio)', output: `${patrimonioAjuste >= 0 ? '+' : ''}${fmt(patrimonioAjuste)}` } : null,
        { label: 'Patrimônio final', output: fmt(Math.max(pOut, 0)) },
        { label: 'Inflação acumulada', input: fmtPct(Math.pow(1 + i, k) - 1), output: fmt(pReal) + ' (real)' },
      ].filter(Boolean) as AuditEntry[];
    }

    rows.push({
      year: k,
      pIn,
      rBruto,
      ir,
      fee: feeAbs,
      rLiq,
      gasto: gastoTotal,
      assetOpex,
      pOut: Math.max(pOut, 0),
      pReal: Math.max(pReal, 0),
      safeWithdrawal: safeW,
      auditLog,
    });

    if (pOut <= 0) {
      brokeYear = k;
      break;
    }

    pPrev = pOut;
  }

  // Renda mensal do ano 1
  const row1 = rows[0];
  let monthlyIncome: MonthlyIncomeResult | undefined;
  if (row1) {
    const brutaAnual = row1.rBruto;
    const liquidaAnual = row1.rLiq;
    const realAnual = liquidaAnual / Math.pow(1 + i, 1);
    monthlyIncome = {
      brutaAnual,
      liquidaAnual,
      realAnual,
      brutaMensal: brutaAnual / 12,
      liquidaMensal: liquidaAnual / 12,
      realMensal: realAnual / 12,
      safeWithdrawalAnual: row1.safeWithdrawal,
      safeWithdrawalMensal: row1.safeWithdrawal ? row1.safeWithdrawal / 12 : undefined,
    };
  }

  return { rows, brokeYear, monthlyIncome, portfolioResult };
}
