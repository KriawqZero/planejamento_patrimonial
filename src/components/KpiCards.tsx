import { useState } from 'react';
import type {
  PortfolioComputedResult, ProjectionResult, ScenarioInputs, YearRow,
  PreservationResult, PreservationConfig,
} from '../types';
import { formatBRL, formatBRLCompact, formatPct } from '../utils/format';
import CardDrawer from './CardDrawer';
import PreservationDrawer from './PreservationDrawer';

interface Props {
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
  portfolioResult?: PortfolioComputedResult;
  preservationResult?: PreservationResult;
  onPreservationConfigChange?: (cfg: PreservationConfig) => void;
}

interface CardProps {
  title: string;
  value: string;
  subtitle?: string;
  variant?: 'default' | 'green' | 'red' | 'yellow' | 'blue';
  onClick?: () => void;
  drilldownData?: YearRow | null;
  inputs?: ScenarioInputs;
}

function Card({ title, value, subtitle, variant = 'default', onClick, drilldownData, inputs }: CardProps) {
  const styles = {
    default: 'bg-card border-outline text-heading',
    green:   'bg-ctp-green/10 border-ctp-green/30 dark:bg-ctp-green/10 dark:border-ctp-green/30 bg-emerald-50 border-emerald-200',
    red:     'bg-ctp-red/10 border-ctp-red/30 dark:bg-ctp-red/10 dark:border-ctp-red/30 bg-red-50 border-red-200',
    yellow:  'bg-ctp-yellow/10 border-ctp-yellow/30 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30 bg-amber-50 border-amber-200',
    blue:    'bg-ctp-blue/10 border-ctp-blue/30 dark:bg-ctp-blue/10 dark:border-ctp-blue/30 bg-blue-50 border-blue-200',
  };
  const textStyles = {
    default: 'text-heading',
    green:   'text-emerald-800 dark:text-ctp-green',
    red:     'text-red-800 dark:text-ctp-red',
    yellow:  'text-amber-800 dark:text-ctp-yellow',
    blue:    'text-blue-800 dark:text-ctp-blue',
  };
  const subtitleColors = {
    default: 'text-muted',
    green:   'text-emerald-500 dark:text-ctp-green/70',
    red:     'text-red-400 dark:text-ctp-red/70',
    yellow:  'text-amber-500 dark:text-ctp-yellow/70',
    blue:    'text-blue-400 dark:text-ctp-blue/70',
  };

  const [drawerOpen, setDrawerOpen] = useState(false);
  const isClickable = Boolean(onClick || drilldownData);

  return (
    <>
      <div
        className={`rounded-xl border shadow-sm p-4 transition-all ${styles[variant]} ${
          isClickable ? 'cursor-pointer hover:scale-[1.01] hover:shadow-md' : ''
        }`}
        onClick={() => {
          onClick?.();
          if (drilldownData) setDrawerOpen(true);
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-1.5">{title}</p>
        <p className={`text-xl font-bold leading-tight ${textStyles[variant]}`}>{value}</p>
        {subtitle && <p className={`text-xs mt-1 ${subtitleColors[variant]}`}>{subtitle}</p>}
        {isClickable && (
          <p className="text-xs text-subtle/60 mt-2 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Ver detalhes
          </p>
        )}
      </div>

      {drilldownData && inputs && (
        <CardDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={title}
          row={drilldownData}
          inputs={inputs}
        />
      )}
    </>
  );
}

function StatusCard({
  title,
  ok,
  okLabel,
  failLabel,
  detail,
}: {
  title: string;
  ok: boolean;
  okLabel: string;
  failLabel: string;
  detail: string;
}) {
  return (
    <div
      className={`rounded-xl border shadow-sm p-4 ${
        ok
          ? 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30'
          : 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-1.5">{title}</p>
      <div className="flex items-center gap-1.5">
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
            ok
              ? 'bg-emerald-200 dark:bg-ctp-green/30'
              : 'bg-red-200 dark:bg-ctp-red/30'
          }`}
        >
          {ok ? (
            <svg className="w-3 h-3 text-emerald-700 dark:text-ctp-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-3 h-3 text-red-600 dark:text-ctp-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </span>
        <p className={`text-sm font-bold ${ok ? 'text-emerald-800 dark:text-ctp-green' : 'text-red-800 dark:text-ctp-red'}`}>
          {ok ? okLabel : failLabel}
        </p>
      </div>
      <p className="text-xs text-muted mt-1">{detail}</p>
    </div>
  );
}

function ClassificationCard({
  title,
  label,
  variant,
  detail,
}: {
  title: string;
  label: string;
  variant: 'green' | 'yellow' | 'red';
  detail: string;
}) {
  const styles = {
    green:  { bg: 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30', text: 'text-emerald-800 dark:text-ctp-green', dot: 'bg-emerald-400 dark:bg-ctp-green' },
    yellow: { bg: 'bg-amber-50 border-amber-200 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30',   text: 'text-amber-800 dark:text-ctp-yellow',   dot: 'bg-amber-400 dark:bg-ctp-yellow' },
    red:    { bg: 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30',             text: 'text-red-800 dark:text-ctp-red',         dot: 'bg-red-400 dark:bg-ctp-red' },
  }[variant];

  return (
    <div className={`rounded-xl border shadow-sm p-4 ${styles.bg}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-1.5">{title}</p>
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${styles.dot}`} />
        <p className={`text-sm font-bold ${styles.text}`}>{label}</p>
      </div>
      <p className="text-xs text-muted mt-1">{detail}</p>
    </div>
  );
}

export default function KpiCards({
  inputs, projection, monthlySpend, portfolioResult,
  preservationResult, onPreservationConfigChange,
}: Props) {
  const [preservationDrawerOpen, setPreservationDrawerOpen] = useState(false);

  const { rows, brokeYear, monthlyIncome } = projection;
  const G = monthlySpend * 12;

  // Quando portfolio ativo: pega valores calculados do engine (rows[0])
  // Quando não: recalcula manualmente (backward compat)
  const portfolioActive = Boolean(inputs.portfolio) && Boolean(portfolioResult);
  const row1 = rows[0];

  const rBrutoAnual1 = portfolioActive && row1 ? row1.rBruto : inputs.patrimonio * (inputs.retornoAnual / 100);
  const irAnual1     = portfolioActive && row1 ? row1.ir    : rBrutoAnual1 * (inputs.imposto / 100);
  const feeAnual1    = portfolioActive && row1 ? row1.fee   : inputs.patrimonio * (inputs.taxConfig?.feeAnual ?? 0) / 100;
  const rLiqAnual1   = rBrutoAnual1 - irAnual1 - feeAnual1;

  // Taxa efetiva para indicadores
  const effectiveReturnRate  = portfolioActive
    ? (portfolioResult!.portfolioReturnGrossAnnual)
    : inputs.retornoAnual / 100;
  const effectiveTaxRate = portfolioActive
    ? portfolioResult!.effectiveTaxRate
    : inputs.imposto / 100;
  const effectiveFeeRate = portfolioActive
    ? portfolioResult!.effectiveFeeRate
    : (inputs.taxConfig?.feeAnual ?? 0) / 100;
  const rLiqRateNet = effectiveReturnRate * (1 - effectiveTaxRate) - effectiveFeeRate;

  const reinvest1 = rLiqAnual1 - G;

  const withdrawRate = inputs.patrimonio > 0 ? (G / inputs.patrimonio) * 100 : 0;
  const pctIncomeSpent = rLiqAnual1 > 0 ? (G / rLiqAnual1) * 100 : Infinity;

  const acimaInflacao = rLiqRateNet > inputs.inflacao / 100;
  const gastaMaisQueRende = G > rLiqAnual1;

  const withdrawClassification =
    withdrawRate < 3
      ? { label: 'Conservador', variant: 'green' as const }
      : withdrawRate <= 5
      ? { label: 'Moderado', variant: 'yellow' as const }
      : { label: 'Agressivo', variant: 'red' as const };

  const incomeClassification =
    pctIncomeSpent === Infinity || pctIncomeSpent > 100
      ? { label: 'Perigoso (>100%)', variant: 'red' as const }
      : pctIncomeSpent > 80
      ? { label: 'Perigoso (>80%)', variant: 'red' as const }
      : pctIncomeSpent > 50
      ? { label: 'Atenção (50–80%)', variant: 'yellow' as const }
      : { label: 'Saudável (<50%)', variant: 'green' as const };

  const HORIZONS = [1, 5, 10, 20];

  const getAtYear = (year: number) => {
    if (brokeYear !== null && year >= brokeYear) return null;
    return rows.find((r) => r.year === year) ?? null;
  };

  return (
    <div className="space-y-5">
      {/* Status row */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">Indicadores</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatusCard
            title="Acima da Inflação"
            ok={acimaInflacao}
            okLabel="Sim"
            failLabel="Não"
            detail={`${formatPct(rLiqRateNet * 100)} líq.${portfolioActive ? ' (ef.)' : ''} vs ${formatPct(inputs.inflacao)} inf.`}
          />
          <StatusCard
            title="Gasto vs Rendimento"
            ok={!gastaMaisQueRende}
            okLabel="Dentro do limite"
            failLabel="Acima do rendimento"
            detail={
              pctIncomeSpent === Infinity
                ? 'Rendimento líquido zero'
                : `${formatPct(pctIncomeSpent, 0)} do rend. líq.`
            }
          />
          <ClassificationCard
            title="Retirada do Patrimônio"
            label={withdrawClassification.label}
            variant={withdrawClassification.variant}
            detail={`${formatPct(withdrawRate, 1)} a.a. (${withdrawRate < 3 ? '<3%' : withdrawRate <= 5 ? '3–5%' : '>5%'})`}
          />
          <ClassificationCard
            title="Consumo do Rendimento"
            label={incomeClassification.label}
            variant={incomeClassification.variant}
            detail={pctIncomeSpent === Infinity ? '>100% do rendimento' : `${formatPct(pctIncomeSpent, 0)} do rend. líq.`}
          />
        </div>
      </div>

      {/* Renda mensal */}
      {monthlyIncome && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
            Renda Mensal (Ano 1)
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card title="Bruta/mês"    value={formatBRL(monthlyIncome.brutaMensal)}    subtitle={`${formatBRL(monthlyIncome.brutaAnual)}/ano`} />
            <Card title="Líquida/mês"  value={formatBRL(monthlyIncome.liquidaMensal)}  subtitle="Após IR + taxas" variant="blue" />
            <Card title="Real/mês"     value={formatBRL(monthlyIncome.realMensal)}      subtitle="Poder de compra" variant="green" />
            {monthlyIncome.safeWithdrawalMensal !== undefined && (
              <Card title="Saque Seguro/mês" value={formatBRL(monthlyIncome.safeWithdrawalMensal)} subtitle={`${formatPct(inputs.safeWithdrawal?.percentualAnual ?? 4)} a.a.`} variant="yellow" />
            )}
          </div>
        </div>
      )}

      {/* Ano 1 details */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">Ano 1 — Detalhes</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card
            title="Rendimento Bruto"
            value={formatBRL(rBrutoAnual1)}
            subtitle={portfolioActive
              ? `${formatPct(effectiveReturnRate * 100, 2)} ponderado`
              : `${formatPct(inputs.retornoAnual)} a.a.`}
            drilldownData={rows[0]}
            inputs={inputs}
          />
          <Card
            title="Rendimento Líquido"
            value={formatBRL(rLiqAnual1)}
            subtitle={portfolioActive
              ? `IR ef. ${formatPct(effectiveTaxRate * 100, 1)} por classe`
              : `${formatPct(rLiqRateNet * 100)} a.a. (após IR)`}
            variant="blue"
            drilldownData={rows[0]}
            inputs={inputs}
          />
          <Card
            title="Imposto Pago (Ano 1)"
            value={formatBRL(irAnual1)}
            subtitle={portfolioActive
              ? `${formatBRL(irAnual1 / 12)}/mês · IR ef. ${formatPct(effectiveTaxRate * 100, 1)}`
              : `${formatPct(inputs.imposto)} sobre rendimento`}
            variant="red"
            drilldownData={rows[0]}
            inputs={inputs}
          />
          <Card
            title="Reinvestimento"
            value={formatBRL(reinvest1)}
            subtitle={reinvest1 >= 0 ? 'Patrimônio crescendo ↑' : 'Patrimônio encolhendo ↓'}
            variant={reinvest1 >= 0 ? 'green' : 'red'}
          />
        </div>
      </div>

      {/* Gasto anual */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">Gastos</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card
            title="Gasto Anual"
            value={formatBRL(G)}
            subtitle={`${formatBRL(monthlySpend)}/mês`}
          />
          <Card
            title="% do Rendimento Líq."
            value={pctIncomeSpent === Infinity ? '—' : `${formatPct(pctIncomeSpent, 0)}`}
            subtitle={pctIncomeSpent > 100 ? 'Consumindo patrimônio' : 'Do rendimento líquido'}
            variant={pctIncomeSpent > 80 ? 'red' : pctIncomeSpent > 50 ? 'yellow' : 'green'}
          />
        </div>
      </div>

      {/* Horizons */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">Projeção do Patrimônio</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {HORIZONS.map((year) => {
            const data = getAtYear(year);
            const broken = brokeYear !== null && year >= brokeYear;
            return (
              <div key={year}>
                {broken ? (
                  <div className="rounded-xl border shadow-sm p-4 bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30">
                    <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-1.5">
                      {year === 1 ? '1 ano' : `${year} anos`}
                    </p>
                    <p className="text-sm font-bold text-red-600 dark:text-ctp-red">Quebra no ano {brokeYear}</p>
                    <p className="text-xs text-muted mt-0.5">Patrimônio esgotado</p>
                  </div>
                ) : (
                  <Card
                    title={year === 1 ? '1 ano' : `${year} anos`}
                    value={data ? formatBRL(data.pOut) : '—'}
                    subtitle={data ? `Real: ${formatBRL(data.pReal)}` : undefined}
                    drilldownData={data}
                    inputs={inputs}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Seção: Sustentabilidade / Preservação de Poder de Compra ── */}
      {preservationResult && (
        <div className="bg-card rounded-2xl border border-outline shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-heading flex items-center gap-2">
                <span className="text-emerald-500">🛡</span>
                Preservação de Poder de Compra
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Saque máximo mantendo o patrimônio real estável
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Seletor de critério */}
              <div className="flex rounded-lg border border-outline overflow-hidden">
                {(['end', 'path'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() =>
                      onPreservationConfigChange?.({
                        ...(inputs.preservationConfig ?? { rule: 'end', horizonYears: 30 }),
                        rule: r,
                      })
                    }
                    className={`px-2 py-1 text-[10px] font-semibold transition-colors ${
                      (inputs.preservationConfig?.rule ?? 'end') === r
                        ? 'bg-brand text-brand-fg'
                        : 'text-muted hover:bg-card-alt'
                    }`}
                    title={r === 'end' ? 'Preserva somente no fim do horizonte' : 'Preserva a cada ano (mais rígido)'}
                  >
                    {r === 'end' ? 'Fim' : 'Caminho'}
                  </button>
                ))}
              </div>
              {/* Seletor de horizonte */}
              <div className="flex rounded-lg border border-outline overflow-hidden">
                {[10, 20, 30, 50].map((yr) => (
                  <button
                    key={yr}
                    onClick={() =>
                      onPreservationConfigChange?.({
                        ...(inputs.preservationConfig ?? { rule: 'end', horizonYears: 30 }),
                        horizonYears: yr,
                      })
                    }
                    className={`px-2 py-1 text-[10px] font-semibold transition-colors ${
                      (inputs.preservationConfig?.horizonYears ?? 30) === yr
                        ? 'bg-brand text-brand-fg'
                        : 'text-muted hover:bg-card-alt'
                    }`}
                  >
                    {yr}a
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card principal */}
            <button
              onClick={() => setPreservationDrawerOpen(true)}
              className={`col-span-1 sm:col-span-1 rounded-xl border p-4 text-left transition-all hover:shadow-md hover:scale-[1.01] ${
                preservationResult.maxMonthlyWithdrawal > 0
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30'
                  : 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30'
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-2">
                Saque máx. preservando poder de compra
              </p>
              <p className={`text-2xl font-bold tabular-nums ${
                preservationResult.maxMonthlyWithdrawal > 0
                  ? 'text-emerald-700 dark:text-ctp-green'
                  : 'text-red-600 dark:text-ctp-red'
              }`}>
                {formatBRL(preservationResult.maxMonthlyWithdrawal)}
                <span className="text-sm font-normal text-muted ml-1">/mês</span>
              </p>
              <p className="text-xs text-muted mt-1">
                R$ de hoje · poder de compra constante
              </p>
              <p className="text-[10px] text-muted/70 mt-1.5">
                Clique para ver gráfico e premissas →
              </p>
            </button>

            {/* Comparação com saque seguro 4% */}
            {monthlyIncome?.safeWithdrawalMensal !== undefined && (
              <div className="rounded-xl border border-outline bg-card-alt p-4">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-2">
                  Saque seguro (4% a.a.)
                </p>
                <p className="text-2xl font-bold tabular-nums text-amber-600 dark:text-ctp-yellow">
                  {formatBRL(monthlyIncome.safeWithdrawalMensal)}
                  <span className="text-sm font-normal text-muted ml-1">/mês</span>
                </p>
                <p className={`text-xs mt-1 font-medium ${
                  preservationResult.maxMonthlyWithdrawal >= monthlyIncome.safeWithdrawalMensal
                    ? 'text-emerald-600 dark:text-ctp-green'
                    : 'text-red-500 dark:text-ctp-red'
                }`}>
                  {preservationResult.maxMonthlyWithdrawal >= monthlyIncome.safeWithdrawalMensal
                    ? `Preservação admite +${formatBRL(preservationResult.maxMonthlyWithdrawal - monthlyIncome.safeWithdrawalMensal)}`
                    : `4% excede preservação em ${formatBRL(monthlyIncome.safeWithdrawalMensal - preservationResult.maxMonthlyWithdrawal)}`}
                </p>
                <p className="text-[10px] text-muted/70 mt-1">
                  Patrimônio × 4% ÷ 12
                </p>
              </div>
            )}

            {/* Diagnóstico */}
            <div className="rounded-xl border border-outline bg-card-alt p-4">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-2">
                Diagnóstico — {preservationResult.horizonYears} anos
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Real final</span>
                  <span className="tabular-nums font-medium">
                    {formatBRLCompact(preservationResult.diagnostics.finalRealWealth)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Mínimo real</span>
                  <span className="tabular-nums font-medium">
                    {formatBRLCompact(preservationResult.diagnostics.minRealWealth)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Retorno líq. nominal</span>
                  <span className="tabular-nums font-medium">
                    {formatPct(preservationResult.diagnostics.effectiveAnnualNetReturn * 100, 2)}
                  </span>
                </div>
                {preservationResult.diagnostics.bindingConstraintYear !== null && (
                  <div className="flex justify-between">
                    <span className="text-amber-600 dark:text-ctp-yellow">Restrição ativa</span>
                    <span className="tabular-nums font-medium text-amber-600 dark:text-ctp-yellow">
                      Ano {preservationResult.diagnostics.bindingConstraintYear}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer de preservação */}
      {preservationResult && (
        <PreservationDrawer
          open={preservationDrawerOpen}
          onClose={() => setPreservationDrawerOpen(false)}
          result={preservationResult}
          p0={inputs.patrimonio}
          safeWithdrawalMonthly={monthlyIncome?.safeWithdrawalMensal}
          currentConfig={inputs.preservationConfig ?? { rule: 'end', horizonYears: 30 }}
          onConfigChange={(cfg) => onPreservationConfigChange?.(cfg)}
        />
      )}
    </div>
  );
}
