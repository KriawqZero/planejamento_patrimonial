/**
 * Preservation Engine — "Saque máximo preservando poder de compra"
 *
 * Conceito central: encontrar o maior saque mensal em R$ de HOJE (poder de compra
 * constante) tal que o patrimônio REAL não caia abaixo de um piso configurável.
 *
 * Diferença em relação ao "saque seguro 4%":
 * - Saque seguro (4%): é um percentual fixo do patrimônio; não garante que o patrimônio
 *   real seja preservado em cenários de inflação alta ou retorno baixo.
 * - Saque máx. preservando poder de compra: garante explicitamente que o patrimônio
 *   real (ajustado pela inflação) não decaia — a busca binária encontra o maior saque
 *   compatível com esse critério.
 *
 * Abordagem de saque: "saque real constante"
 * - O usuário recebe o valor em R$ de hoje (poder de compra fixo).
 * - Em termos nominais, o saque cresce com a inflação a cada ano:
 *     G_nominal_ano_k = G_real × (1 + i)^(k−1)
 *
 * Critérios disponíveis:
 * - 'end'  → patrimônio_real[T] ≥ P0 × piso  (mais generoso)
 * - 'path' → patrimônio_real[t] ≥ P0 × piso para todo t  (mais rígido)
 *
 * Método: busca binária (bisseção) com tolerância configurável.
 * Performance: O(log2(range/tol) × horizonte) — tipicamente < 2 400 operações.
 */
import type {
  AssetItem,
  TimelineEvent,
  PortfolioAllocation,
  PreservationConfig,
  PreservationResult,
} from '../types';
import { computePortfolioFromAllocation, applyEvents, totalAssetOpex, isoYearOf } from './compute';

// ── Parâmetros da simulação de preservação ────────────────────

export interface PreservationParams {
  P0: number;
  r: number;          // retorno anual bruto (decimal) — fallback quando sem portfolio
  i: number;          // inflação anual (decimal)
  t: number;          // alíquota IR (decimal) — fallback
  feeAnual?: number;  // fee anual (decimal) — fallback
  assets?: AssetItem[];
  events?: TimelineEvent[];
  portfolio?: PortfolioAllocation;
  baseYear?: number;
  preservationConfig?: PreservationConfig;
}

// ── Resultado interno da simulação ────────────────────────────

interface SimResult {
  ok: boolean;
  finalRealWealth: number;
  minRealWealth: number;
  bindingConstraintYear: number | null;
  realWealthPath: number[];
}

// ── Simulação determinística com saque real constante ─────────

/**
 * Simula `horizonYears` anos com um saque mensal de poder de compra constante
 * `monthlyRealWithdrawal` (R$ de hoje). O saque nominal cresce com a inflação.
 * Retorna se o critério de preservação foi atendido, além de métricas diagnósticas.
 */
function simulatePreservation(
  monthlyRealWithdrawal: number,
  {
    P0,
    rEffBase,
    tEff,
    feeEff,
    i,
    assets,
    events,
    baseYear,
    horizonYears,
    rule,
    minRealFloor,
  }: {
    P0: number;
    rEffBase: number;
    tEff: number;
    feeEff: number;
    i: number;
    assets: AssetItem[];
    events: TimelineEvent[];
    baseYear: number;
    horizonYears: number;
    rule: 'end' | 'path';
    minRealFloor: number;
  },
): SimResult {
  let pPrev = P0;
  const p0Real = P0; // referência: patrimônio real no instante 0
  let minRealWealth = P0;
  let bindingConstraintYear: number | null = null;
  const realWealthPath: number[] = [P0]; // índice 0 = ano 0 (início)

  for (let k = 1; k <= horizonYears; k++) {
    // Saque nominal do ano k: poder de compra constante crescendo com inflação
    const inflFactor = Math.pow(1 + i, k - 1);
    const G_nominal = monthlyRealWithdrawal * 12 * inflFactor;

    // Eventos do ano
    const { patrimonioAjuste, gastoExtra, retornoOverride } = applyEvents(events, k, baseYear, rEffBase);
    const rEff_k = retornoOverride ?? rEffBase;

    // OPEX de ativos (calendário: baseYear + k - 1)
    const opex = totalAssetOpex(assets, baseYear + k - 1, baseYear);

    // Rendimentos
    const rBruto = pPrev * rEff_k;
    const ir     = rBruto * tEff;
    const feeAbs = pPrev * feeEff;
    const rLiq   = rBruto - ir - feeAbs;

    // Gasto total (saque + eventos + OPEX)
    const totalSpend = G_nominal + gastoExtra + opex;

    // Patrimônio nominal
    const pOut = pPrev + rLiq - totalSpend + patrimonioAjuste;

    // Falência total
    if (pOut <= 0) {
      realWealthPath.push(0);
      return {
        ok: false,
        finalRealWealth: 0,
        minRealWealth: 0,
        bindingConstraintYear: k,
        realWealthPath,
      };
    }

    // Patrimônio real (poder de compra de hoje)
    const pReal = pOut / Math.pow(1 + i, k);
    realWealthPath.push(pReal);

    if (pReal < minRealWealth) {
      minRealWealth = pReal;
    }

    // Critério 'path': verificar em cada ano
    if (rule === 'path' && pReal < p0Real * minRealFloor) {
      if (bindingConstraintYear === null) bindingConstraintYear = k;
      return {
        ok: false,
        finalRealWealth: pReal,
        minRealWealth,
        bindingConstraintYear,
        realWealthPath,
      };
    }

    pPrev = pOut;
  }

  const finalRealWealth = realWealthPath[realWealthPath.length - 1];

  // Critério 'end': verificar apenas no final
  if (rule === 'end' && finalRealWealth < p0Real * minRealFloor) {
    // Encontrar o ano de maior restrição (menor pReal)
    bindingConstraintYear = realWealthPath.indexOf(minRealWealth);
    return {
      ok: false,
      finalRealWealth,
      minRealWealth,
      bindingConstraintYear,
      realWealthPath,
    };
  }

  return {
    ok: true,
    finalRealWealth,
    minRealWealth,
    bindingConstraintYear: null,
    realWealthPath,
  };
}

// ── Ponto de entrada público: busca binária ───────────────────

/**
 * Encontra o maior saque mensal (em poder de compra de hoje) que preserva o
 * patrimônio real conforme o critério configurado.
 *
 * @returns PreservationResult com o valor encontrado e diagnósticos completos.
 */
export function computeMaxMonthlyWithdrawalPreservingRealPower(
  params: PreservationParams,
): PreservationResult {
  const {
    P0,
    r: rBase,
    i,
    t,
    feeAnual = 0,
    assets = [],
    events = [],
    portfolio,
    baseYear = new Date().getFullYear(),
    preservationConfig,
  } = params;

  const rule         = preservationConfig?.rule         ?? 'end';
  const horizonYears = preservationConfig?.horizonYears ?? 30;
  const minRealFloor = preservationConfig?.minRealFloor ?? 1.0;

  // Taxas efetivas: portfolio tem precedência
  let rEffBase: number;
  let tEff: number;
  let feeEff: number;

  if (portfolio) {
    const pr = computePortfolioFromAllocation(portfolio, P0, feeAnual);
    rEffBase = pr.portfolioReturnGrossAnnual;
    tEff     = pr.effectiveTaxRate;
    feeEff   = pr.effectiveFeeRate;
  } else {
    rEffBase = rBase;
    tEff     = t;
    feeEff   = feeAnual;
  }

  const effectiveAnnualNetReturn = rEffBase * (1 - tEff) - feeEff;

  const simConfig = {
    P0, rEffBase, tEff, feeEff, i,
    assets, events, baseYear, horizonYears, rule, minRealFloor,
  };

  // Retorno real líquido anual: se negativo, qualquer saque > 0 corrói o real
  const rRealNet = (1 + effectiveAnnualNetReturn) / (1 + i) - 1;

  // Caso degenerado: retorno real líquido tão negativo que nem saque 0 preserva
  if (rRealNet < -0.5) {
    const noWithdrawalSim = simulatePreservation(0, simConfig);
    return {
      maxMonthlyWithdrawal: 0,
      rule,
      horizonYears,
      diagnostics: {
        bindingConstraintYear: noWithdrawalSim.bindingConstraintYear,
        finalRealWealth: noWithdrawalSim.finalRealWealth,
        minRealWealth: noWithdrawalSim.minRealWealth,
        effectiveAnnualNetReturn,
        p0Real: P0,
        assumptionsSummary: buildAssumptionsSummary(params, rEffBase, tEff, feeEff, horizonYears, rule),
        realWealthPath: noWithdrawalSim.realWealthPath,
      },
    };
  }

  // Limite superior da busca: rendimento real mensal × P0 × 2 (generoso)
  // Se rRealNet ≤ 0, usa 1% a.m. do P0 como fallback mínimo para checar
  const highAnnual = Math.max(P0 * Math.max(rRealNet, 0.01), P0 * 0.005);
  let low = 0;
  let high = highAnnual / 12;

  // Checar se o limite superior é suficiente (expandir se necessário)
  {
    let attempts = 0;
    while (simulatePreservation(high, simConfig).ok && attempts < 10) {
      high *= 2;
      attempts++;
    }
  }

  // Bisseção
  const tolerance = Math.max(1, P0 * 0.0001); // R$1 ou 0,01% do patrimônio
  const maxIterations = 80;

  let bestWithdrawal = 0;
  let bestSim = simulatePreservation(0, simConfig);

  for (let iter = 0; iter < maxIterations && high - low > tolerance; iter++) {
    const mid = (low + high) / 2;
    const sim = simulatePreservation(mid, simConfig);
    if (sim.ok) {
      bestWithdrawal = mid;
      bestSim = sim;
      low = mid;
    } else {
      high = mid;
    }
  }

  // Se low=0 ainda, verificar se saque=0 é ok
  if (bestWithdrawal === 0) {
    bestSim = simulatePreservation(0, simConfig);
    if (!bestSim.ok) {
      // Nem com saque zero é possível preservar (e.g., retorno < inflação e muito negativo)
      bestWithdrawal = 0;
    }
  }

  return {
    maxMonthlyWithdrawal: bestWithdrawal,
    rule,
    horizonYears,
    diagnostics: {
      bindingConstraintYear: bestSim.bindingConstraintYear,
      finalRealWealth: bestSim.finalRealWealth,
      minRealWealth: bestSim.minRealWealth,
      effectiveAnnualNetReturn,
      p0Real: P0,
      assumptionsSummary: buildAssumptionsSummary(params, rEffBase, tEff, feeEff, horizonYears, rule),
      realWealthPath: bestSim.realWealthPath,
    },
  };
}

// ── Monte Carlo: limite com probabilidade alvo ────────────────

export interface PreservationMCParams extends PreservationParams {
  volatilidade: number;  // desvio padrão anual do retorno (decimal)
  simulacoes?: number;   // default: 400
  targetSuccessProb?: number; // default: 0.9 (90%)
}

export interface PreservationMCResult {
  maxMonthlyWithdrawal: number;
  successProbability: number;
  targetSuccessProb: number;
  rule: 'end' | 'path';
  horizonYears: number;
  p5Monthly: number;   // percentil 5 dos saques máximos das simulações individuais
  p50Monthly: number;  // percentil 50
  p95Monthly: number;  // percentil 95
}

/**
 * Versão probabilística: encontra o maior saque mensal tal que pelo menos
 * `targetSuccessProb` das simulações Monte Carlo preservam o patrimônio real.
 *
 * Método: bisseção externa no saque; cada ponto avaliado roda N simulações estocásticas.
 * Performance estimada: O(log2(range/tol) × N × horizonte) ≈ 3 200 000 ops para
 * N=500 — roda em < 100ms em JS moderno; não requer worker.
 */
export function computeMaxMonthlyWithdrawalPreservingRealPowerMC(
  params: PreservationMCParams,
): PreservationMCResult {
  const {
    P0,
    r: rBase,
    i,
    t,
    feeAnual = 0,
    assets = [],
    events = [],
    portfolio,
    baseYear = new Date().getFullYear(),
    preservationConfig,
    volatilidade,
    simulacoes = 400,
    targetSuccessProb = 0.9,
  } = params;

  const rule         = preservationConfig?.rule         ?? 'end';
  const horizonYears = preservationConfig?.horizonYears ?? 30;
  const minRealFloor = preservationConfig?.minRealFloor ?? 1.0;

  let rEffBase: number;
  let tEff: number;
  let feeEff: number;

  if (portfolio) {
    const pr = computePortfolioFromAllocation(portfolio, P0, feeAnual);
    rEffBase = pr.portfolioReturnGrossAnnual;
    tEff     = pr.effectiveTaxRate;
    feeEff   = pr.effectiveFeeRate;
  } else {
    rEffBase = rBase;
    tEff     = t;
    feeEff   = feeAnual;
  }

  // Box-Muller para gerar normal padrão
  function randNormal(): number {
    const u1 = Math.random();
    const u2 = Math.random();
    return Math.sqrt(-2 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2 * Math.PI * u2);
  }

  /**
   * Calcula a fração de simulações que atendem o critério para um dado saque.
   * Cada simulação usa retorno anual estocástico: rEff_k ~ N(rEffBase, vol).
   */
  function successRate(monthlyWithdrawal: number): number {
    let successes = 0;
    for (let sim = 0; sim < simulacoes; sim++) {
      let pPrev = P0;
      let ok = true;

      for (let k = 1; k <= horizonYears; k++) {
        const inflFactor = Math.pow(1 + i, k - 1);
        const G_nominal = monthlyWithdrawal * 12 * inflFactor;

        // Retorno estocástico (log-normal via aproximação aditiva gaussiana)
        const rStochastic = rEffBase + volatilidade * randNormal();

        // Eventos determinísticos (não são estocásticos)
        const { patrimonioAjuste, gastoExtra, retornoOverride } = applyEvents(events, k, baseYear, rEffBase);
        const rEff_k = retornoOverride ?? rStochastic;

        const opex   = totalAssetOpex(assets, baseYear + k - 1, baseYear);
        const rBruto = pPrev * rEff_k;
        const ir     = rBruto * tEff;
        const feeAbs = pPrev * feeEff;
        const rLiq   = rBruto - ir - feeAbs;

        const pOut = pPrev + rLiq - G_nominal - gastoExtra - opex + patrimonioAjuste;
        if (pOut <= 0) { ok = false; break; }

        const pReal = pOut / Math.pow(1 + i, k);
        if (rule === 'path' && pReal < P0 * minRealFloor) { ok = false; break; }

        pPrev = pOut;
      }

      if (ok) {
        if (rule === 'end') {
          const finalPReal = pPrev / Math.pow(1 + i, horizonYears);
          if (finalPReal >= P0 * minRealFloor) successes++;
        } else {
          successes++;
        }
      }
    }
    return successes / simulacoes;
  }

  // Limite superior
  const highAnnual = Math.max(P0 * Math.max((1 + rEffBase * (1 - tEff) - feeEff) / (1 + i) - 1, 0.01), P0 * 0.005);
  let low = 0;
  let high = highAnnual / 12;

  {
    let attempts = 0;
    while (successRate(high) >= targetSuccessProb && attempts < 8) {
      high *= 2;
      attempts++;
    }
  }

  const tolerance = Math.max(1, P0 * 0.0001);
  const maxIterations = 60;

  let bestWithdrawal = 0;
  let bestSuccessRate = successRate(0);

  for (let iter = 0; iter < maxIterations && high - low > tolerance; iter++) {
    const mid = (low + high) / 2;
    const rate = successRate(mid);
    if (rate >= targetSuccessProb) {
      bestWithdrawal = mid;
      bestSuccessRate = rate;
      low = mid;
    } else {
      high = mid;
    }
  }

  // Percentis p5/p50/p95 via amostragem
  const samples: number[] = [];
  for (let s = 0; s < 200; s++) {
    let lo = 0, hi = bestWithdrawal * 3;
    for (let it = 0; it < 40 && hi - lo > tolerance; it++) {
      const mid = (lo + hi) / 2;
      let pPrev = P0;
      let ok = true;
      for (let k = 1; k <= horizonYears; k++) {
        const inflFactor = Math.pow(1 + i, k - 1);
        const G_nominal = mid * 12 * inflFactor;
        const rStochastic = rEffBase + volatilidade * randNormal();
        const { patrimonioAjuste, gastoExtra, retornoOverride } = applyEvents(events, k, baseYear, rEffBase);
        const rEff_k = retornoOverride ?? rStochastic;
        const opex   = totalAssetOpex(assets, baseYear + k - 1, baseYear);
        const rBruto = pPrev * rEff_k;
        const ir     = rBruto * tEff; const feeAbs = pPrev * feeEff;
        const rLiq   = rBruto - ir - feeAbs;
        const pOut = pPrev + rLiq - G_nominal - gastoExtra - opex + patrimonioAjuste;
        if (pOut <= 0) { ok = false; break; }
        const pReal = pOut / Math.pow(1 + i, k);
        if (rule === 'path' && pReal < P0 * minRealFloor) { ok = false; break; }
        pPrev = pOut;
      }
      if (ok) { lo = mid; } else { hi = mid; }
    }
    samples.push(lo);
  }
  samples.sort((a, b) => a - b);

  return {
    maxMonthlyWithdrawal: bestWithdrawal,
    successProbability: bestSuccessRate,
    targetSuccessProb,
    rule,
    horizonYears,
    p5Monthly:  samples[Math.floor(samples.length * 0.05)]  ?? 0,
    p50Monthly: samples[Math.floor(samples.length * 0.50)]  ?? 0,
    p95Monthly: samples[Math.floor(samples.length * 0.95)]  ?? 0,
  };
}

// ── Helper interno ─────────────────────────────────────────────

function buildAssumptionsSummary(
  params: PreservationParams,
  rEffBase: number,
  tEff: number,
  feeEff: number,
  horizonYears: number,
  rule: string,
): string[] {
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  const rNetAnual = rEffBase * (1 - tEff) - feeEff;
  const rRealNet  = (1 + rNetAnual) / (1 + params.i) - 1;
  return [
    `Retorno bruto: ${pct(rEffBase)} a.a.`,
    `IR efetivo: ${pct(tEff)}`,
    `Fee anual: ${pct(feeEff)}`,
    `Retorno líquido nominal: ${pct(rNetAnual)} a.a.`,
    `Inflação: ${pct(params.i)} a.a.`,
    `Retorno líquido real: ${pct(rRealNet)} a.a.`,
    `Horizonte: ${horizonYears} anos`,
    `Critério: ${rule === 'end' ? 'preserva no fim' : 'preserva ao longo'}`,
    params.portfolio ? 'Alocação por classes: ativa' : 'Retorno manual (sem alocação)',
  ];
}

/** Ano de calendário em que o dado foi gerado — helper de isoYearOf */
export { isoYearOf };
