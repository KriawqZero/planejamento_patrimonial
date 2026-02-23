/* ================================================================
   Core financial planning types
   schemaVersion: 1
   ================================================================ */

// ── Basic ─────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  monthlyValue: number;
}

export type Currency = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'CAD';

// ── FX Config ─────────────────────────────────────────────────────

/** Taxas de câmbio fixas (BRL como moeda base, i.e. 1 BRL = X moeda) */
export interface FXConfig {
  baseCurrency: Currency;
  /** Quantas unidades de BRL por 1 unidade da moeda. Ex: USD → 5.0 significa 1 USD = R$5 */
  rates: Partial<Record<Currency, number>>;
  ratesDate?: string; // ISO date
}

export const DEFAULT_FX_RATES: Record<Currency, number> = {
  BRL: 1,
  USD: 5.8,
  EUR: 6.3,
  GBP: 7.4,
  CAD: 4.3,
};

// ── Tax & Fees Config ─────────────────────────────────────────────

export interface TaxConfig {
  rendimento: number;    // % efetivo sobre rendimentos (ex: 15)
  ganhoCapital: number;  // % sobre ganho de capital em eventos de venda (ex: 15)
  feeAnual: number;      // % taxa de adm/custódia ao ano (ex: 0.5)
  spreadCambio: number;  // % spread/IOF ao trocar moeda (ex: 2)
}

// ── Assets (CAPEX/OPEX) ────────────────────────────────────────────

export type AssetType = 'imovel' | 'carro' | 'barco' | 'aviao' | 'outros';

export interface AssetItem {
  id: string;
  name: string;
  type: AssetType;
  capex: number;            // custo de aquisição
  capexDate?: string;       // ISO date YYYY-MM-DD
  opexAnual: number;        // custo operacional anual
  opexVariavel?: number;    // custo variável (opcional)
  depreciacao?: number;     // % depreciação ao ano (ex: 10)
  moeda?: Currency;
}

// ── Timeline Events ────────────────────────────────────────────────

export type EventType =
  | 'aporte'
  | 'retirada'
  | 'compra_ativo'
  | 'venda_ativo'
  | 'choque_retorno'
  | 'mudanca_gasto'
  | 'mudanca_pais'
  | 'fee_extra';

export interface TimelineEvent {
  id: string;
  date: string;         // YYYY-MM-DD
  type: EventType;
  description: string;
  value?: number;       // aporte/retirada/choque(%), mudanca_gasto, fee_extra
  assetId?: string;     // referência a AssetItem
  currency?: Currency;  // para mudanca_pais
}

// ── Portfolio Allocation ───────────────────────────────────────────

export interface PortfolioAllocation {
  rendaFixa: number;    // % 0-100
  acoes: number;        // % 0-100
  caixa: number;        // % 0-100
  exterior: number;     // % 0-100
  // Retornos esperados por classe (% a.a.)
  returnRendaFixa: number;
  returnAcoes: number;
  returnCaixa: number;
  returnExterior: number;
  // Volatilidade por classe (% a.a.) — usada no Monte Carlo
  volRendaFixa: number;
  volAcoes: number;
  volCaixa: number;
  volExterior: number;
  // Imposto sobre rendimento por classe (% 0-100, default: 15)
  taxRendaFixa?: number;
  taxAcoes?: number;
  taxCaixa?: number;
  taxExterior?: number;
  // Fee anual por classe (% a.a., default: feeAnual global)
  feeRendaFixa?: number;
  feeAcoes?: number;
  feeCaixa?: number;
  feeExterior?: number;
}

// ── Portfolio Computation Results ─────────────────────────────────

export interface PortfolioClassResult {
  assetClassId: string;
  label: string;
  weight: number;             // fração decimal 0-1
  returnAnnualGross: number;  // retorno bruto anual (decimal)
  returnAnnualNet: number;    // retorno líquido anual (decimal)
  incomeTaxRate: number;      // alíquota IR decimal
  feeRate: number;            // fee anual decimal
  /** Valores absolutos calculados sobre um patrimônio de referência */
  incomeGrossAnnual: number;
  taxPaidAnnual: number;
  feesPaidAnnual: number;
  incomeNetAnnual: number;
  /** % do total da renda bruta da carteira */
  portfolioShareIncome: number;
}

export interface PortfolioComputedResult {
  /** Retorno bruto ponderado da carteira (decimal) */
  portfolioReturnGrossAnnual: number;
  /** Retorno líquido efetivo (após IR e fees ponderados, decimal) */
  portfolioReturnNetAnnual: number;
  /** Alíquota efetiva média ponderada de IR */
  effectiveTaxRate: number;
  /** Fee anual efetivo médio ponderado */
  effectiveFeeRate: number;
  /** Valores absolutos totais (baseados no patrimônio de referência) */
  totalIncomeGross: number;
  totalTaxPaid: number;
  totalFeesPaid: number;
  totalIncomeNet: number;
  perClass: PortfolioClassResult[];
}

// ── Safe Withdrawal ────────────────────────────────────────────────

export interface SafeWithdrawalConfig {
  mode: 'percentual_fixo' | 'guardrails';
  percentualAnual: number;  // ex: 4 = 4% a.a.
  guardrailsEnabled: boolean;
  guardrailMin?: number;    // % redução mínima em drawdown (ex: 10)
  guardrailMax?: number;    // % aumento máximo em ano bom (ex: 5)
}

// ── Monte Carlo ────────────────────────────────────────────────────

export interface MonteCarloConfig {
  enabled: boolean;
  simulacoes: number;   // ex: 500
  horizonte: number;    // anos
  volatilidade: number; // % desvio padrão anual
}

// ── Scenario Inputs ────────────────────────────────────────────────

/** Compatível com v0 (campos existentes) + campos novos opcionais */
export interface ScenarioInputs {
  // ── Campos originais (v0 compat) ──
  patrimonio: number;
  retornoAnual: number;      // % ex: 14 = 14% a.a.
  inflacao: number;          // % ex: 5 = 5% a.a.
  imposto: number;           // % sobre rendimento ex: 15
  gastoMensalManual: number;
  useCategories: boolean;
  categories: Category[];

  // ── Campos v1 (todos opcionais para backward compat) ──
  taxConfig?: TaxConfig;
  fxConfig?: FXConfig;
  assets?: AssetItem[];
  events?: TimelineEvent[];
  portfolio?: PortfolioAllocation;
  safeWithdrawal?: SafeWithdrawalConfig;
  monteCarlo?: MonteCarloConfig;
  horizonte?: number;        // anos de projeção (default: 20)
  preservationConfig?: PreservationConfig;
}

// ── Scenario ───────────────────────────────────────────────────────

export interface Scenario {
  id: string;
  name: string;
  inputs: ScenarioInputs;
  createdAt?: string;
  updatedAt?: string;
}

// ── Export File Schema ─────────────────────────────────────────────

export interface ExportFile {
  schemaVersion: 1;
  exportedAt: string;
  appVersion?: string;
  scenarios: Scenario[];
}

// ── Projection Row ─────────────────────────────────────────────────

export interface YearRow {
  year: number;
  pIn: number;
  rBruto: number;
  ir: number;
  fee: number;           // taxa de adm (nova)
  rLiq: number;
  gasto: number;
  assetOpex: number;     // custo de ativos (nova)
  pOut: number;
  pReal: number;
  safeWithdrawal?: number; // saque seguro calculado
  auditLog?: AuditEntry[]; // log de cálculo
}

export interface AuditEntry {
  label: string;
  input?: string;
  output: string;
}

export interface ProjectionResult {
  rows: YearRow[];
  brokeYear: number | null;
  monthlyIncome?: MonthlyIncomeResult;
  /** Breakdown da carteira por classe (quando allocationEnabled) */
  portfolioResult?: PortfolioComputedResult;
}

// ── Monthly Income ─────────────────────────────────────────────────

export interface MonthlyIncomeResult {
  brutaAnual: number;
  liquidaAnual: number;
  realAnual: number;
  brutaMensal: number;
  liquidaMensal: number;
  realMensal: number;
  safeWithdrawalAnual?: number;
  safeWithdrawalMensal?: number;
}

// ── Monte Carlo Result ─────────────────────────────────────────────

export interface MonteCarloResult {
  p5: number[];    // percentil 5 por ano
  p50: number[];   // percentil 50 por ano
  p95: number[];   // percentil 95 por ano
  probManteve: number;   // % simulações que não quebraram
  probDrawdown: number;  // % simulações com drawdown > 30%
  finalValues: number[]; // valores finais de todas as simulações
}

// ── Preservation of Real Purchasing Power ─────────────────────

/**
 * Critério e horizonte para o cálculo de "saque máximo preservando poder de compra".
 * Persistido no cenário — backward compat (tudo opcional).
 */
export interface PreservationConfig {
  /** 'end' = preserva no fim do horizonte; 'path' = preserva a cada ano (mais rígido) */
  rule: 'end' | 'path';
  /** Horizonte em anos. Aceita 10, 20, 30, 50. */
  horizonYears: number;
  /**
   * Piso mínimo do patrimônio real como fração de P0.
   * Ex: 1.0 = não pode perder nada. 0.8 = tolera perda de 20%.
   * Default: 1.0
   */
  minRealFloor?: number;
}

export interface PreservationDiagnostics {
  /** Ano em que a restrição ficou mais próxima do limite (rule=path) */
  bindingConstraintYear: number | null;
  /** Patrimônio real no fim do horizonte (poder de compra de hoje) */
  finalRealWealth: number;
  /** Menor patrimônio real atingido ao longo do caminho */
  minRealWealth: number;
  /** Retorno anual líquido efetivo usado na simulação */
  effectiveAnnualNetReturn: number;
  /** Patrimônio real de referência (P0) */
  p0Real: number;
  /** Resumo das premissas usadas */
  assumptionsSummary: string[];
  /** Série do patrimônio real ano a ano com o saque encontrado */
  realWealthPath: number[];
}

export interface PreservationResult {
  /**
   * Saque mensal máximo em R$ de hoje (poder de compra constante).
   * Em meses futuros, o valor nominal cresce com a inflação.
   * 0 = impossível preservar com qualquer saque positivo.
   */
  maxMonthlyWithdrawal: number;
  rule: 'end' | 'path';
  horizonYears: number;
  diagnostics: PreservationDiagnostics;
}

// ── Governance ─────────────────────────────────────────────────────

export interface GovernanceItem {
  id: string;
  category: string;
  label: string;
  done: boolean;
  notes?: string;
}
