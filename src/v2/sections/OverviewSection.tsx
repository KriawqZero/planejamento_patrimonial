/**
 * OverviewSection — "Visão Geral" em 100vh.
 * Layout: alerta (condicional) + 3 colunas (Resumo | Performance | Renda) + linha inferior.
 * Nenhum scroll global — apenas scroll interno nos painéis se necessário.
 */
import { useState } from 'react';
import type { ScenarioInputs, ProjectionResult, PortfolioComputedResult } from '../../types';
import { formatBRL, formatBRLCompact, formatPct } from '../../utils/format';
import Panel from '../layout/Panel';
import TooltipRich from '../layout/TooltipRich';
import ProjectionChart from '../../components/ProjectionChart';
import AllocationBreakdown from '../../components/AllocationBreakdown';
import ProjectionTable from '../../components/ProjectionTable';

interface Props {
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
  portfolioResult?: PortfolioComputedResult;
  focusMode: boolean;
}

// ── Componentes internos ───────────────────────────────────────

function MetricRow({
  label,
  value,
  sub,
  variant = 'default',
  tooltipContent,
}: {
  label: string;
  value: string;
  sub?: string;
  variant?: 'default' | 'green' | 'red' | 'yellow' | 'blue';
  tooltipContent?: Parameters<typeof TooltipRich>[0]['content'];
}) {
  const valueColors = {
    default: 'text-heading',
    green:   'text-emerald-600 dark:text-ctp-green',
    red:     'text-red-600 dark:text-ctp-red',
    yellow:  'text-amber-600 dark:text-ctp-yellow',
    blue:    'text-blue-600 dark:text-ctp-blue',
  };

  const row = (
    <div className="flex items-center justify-between py-1.5 border-b border-faint last:border-0">
      <span className="text-xs text-subtle">{label}</span>
      <div className="text-right">
        <span className={`text-sm font-bold tabular-nums ${valueColors[variant]}`}>{value}</span>
        {sub && <span className="block text-[11px] text-muted tabular-nums">{sub}</span>}
      </div>
    </div>
  );

  if (tooltipContent) {
    return (
      <TooltipRich content={tooltipContent} position="top">
        {row}
      </TooltipRich>
    );
  }
  return row;
}

function StatusBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${
        ok
          ? 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30 text-emerald-700 dark:text-ctp-green'
          : 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30 text-red-600 dark:text-ctp-red'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          ok ? 'bg-emerald-500 dark:bg-ctp-green' : 'bg-red-500 dark:bg-ctp-red'
        }`}
      />
      {label}
    </div>
  );
}

// ── Painel Resumo ─────────────────────────────────────────────

function SummaryPanel({ inputs, projection, monthlySpend, portfolioResult }: Omit<Props, 'focusMode'>) {
  const { rows, brokeYear } = projection;
  const portfolioActive = Boolean(inputs.portfolio && portfolioResult);

  const retornoNet = portfolioActive
    ? portfolioResult!.portfolioReturnNetAnnual * 100
    : inputs.retornoAnual * (1 - inputs.imposto / 100) - (inputs.taxConfig?.feeAnual ?? 0);
  const retornoGross = portfolioActive
    ? portfolioResult!.portfolioReturnGrossAnnual * 100
    : inputs.retornoAnual;

  const irAnual = portfolioActive
    ? portfolioResult!.totalTaxPaid
    : inputs.patrimonio * (inputs.retornoAnual / 100) * (inputs.imposto / 100);

  const G = monthlySpend * 12;
  const rLiqAnual1 = rows[0]?.rLiq ?? 0;
  const reinvest = rLiqAnual1 - G;
  const pctIncomeSpent = rLiqAnual1 > 0 ? (G / rLiqAnual1) * 100 : Infinity;

  const withdrawRate = inputs.patrimonio > 0 ? (G / inputs.patrimonio) * 100 : 0;
  const acimaInflacao = retornoNet > inputs.inflacao;

  const row10 = rows.find(r => r.year === 10);
  const row20 = rows.find(r => r.year === 20);

  return (
    <Panel
      title="Resumo"
      icon={
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      }
      info="Indicadores principais do cenário: retorno, impostos, evolução patrimonial."
      flex
    >
      {/* Status badges */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <StatusBadge ok={acimaInflacao} label={acimaInflacao ? 'Acima da inflação' : 'Abaixo da inflação'} />
        <StatusBadge ok={reinvest >= 0} label={reinvest >= 0 ? 'Patrimônio crescendo' : 'Patrimônio reduzindo'} />
        <StatusBadge ok={brokeYear == null} label={brokeYear == null ? 'Não quebra' : `Quebra Ano ${brokeYear}`} />
      </div>

      {/* Metrics */}
      <div className="space-y-0">
        <MetricRow label="Patrimônio" value={formatBRL(inputs.patrimonio)}
          tooltipContent={{ label: 'Patrimônio inicial', definition: 'Valor financeiro total investido.', value: formatBRL(inputs.patrimonio) }} />
        <MetricRow label="Retorno bruto" value={formatPct(retornoGross, 2)}
          sub={`Líq.: ${formatPct(retornoNet, 2)}`}
          variant={portfolioActive ? 'blue' : 'default'}
          tooltipContent={{
            label: 'Retorno anual',
            definition: portfolioActive ? 'Calculado via alocação por classe.' : 'Taxa nominal informada manualmente.',
            formula: portfolioActive ? 'Σ(peso_i × retorno_i)' : 'campo manual',
            premises: portfolioActive
              ? portfolioResult!.perClass.map(c => `${c.label}: ${formatPct(c.returnAnnualGross * 100, 1)}`)
              : [`IR: ${formatPct(inputs.imposto)}`],
            effectiveTaxRate: portfolioActive ? formatPct(portfolioResult!.effectiveTaxRate * 100, 1) : undefined,
          }} />
        <MetricRow label="Inflação" value={formatPct(inputs.inflacao, 2)} />
        <MetricRow label="Gasto mensal" value={formatBRL(monthlySpend)} sub={`Anual: ${formatBRL(G)}`} />
        <MetricRow label="IR pago/ano" value={formatBRL(irAnual)} sub={formatBRL(irAnual / 12) + '/mês'} variant="red"
          tooltipContent={{
            label: 'Imposto de renda anual',
            value: formatBRL(irAnual),
            formula: portfolioActive ? 'Σ(renda_i × alíquota_i)' : 'rBruto × alíquota',
            premises: portfolioActive
              ? portfolioResult!.perClass.map(c => `${c.label}: ${formatBRL(c.taxPaidAnnual)} (${formatPct(c.incomeTaxRate * 100, 0)})`)
              : [`Alíquota: ${formatPct(inputs.imposto)}`],
            effectiveTaxRate: portfolioActive ? formatPct(portfolioResult!.effectiveTaxRate * 100, 1) : undefined,
          }} />
        <MetricRow label="% renda gasta" value={pctIncomeSpent === Infinity ? '—' : formatPct(pctIncomeSpent, 0)}
          variant={pctIncomeSpent > 80 ? 'red' : pctIncomeSpent > 50 ? 'yellow' : 'green'}
          tooltipContent={{ label: 'Consumo do rendimento líquido', formula: 'gastoAnual / rendimentoLíqAnual' }} />
        <MetricRow label="Retirada do patrimônio" value={formatPct(withdrawRate, 1)}
          variant={withdrawRate > 5 ? 'red' : withdrawRate > 3 ? 'yellow' : 'green'} />
      </div>

      {/* Patrimônio futuro */}
      <div className="mt-3 pt-3 border-t border-faint space-y-1">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">Patrimônio futuro</span>
        <div className="grid grid-cols-2 gap-1.5 mt-1">
          {[{ year: 10, row: row10 }, { year: 20, row: row20 }].map(({ year, row }) => (
            <div key={year}
              className={`rounded-lg border px-2 py-1.5 ${
                row == null ? 'border-red-200 dark:border-ctp-red/30 bg-red-50 dark:bg-ctp-red/10' : 'border-faint bg-card-alt'
              }`}
            >
              <span className="text-[10px] text-muted block">{year} anos</span>
              <span className={`text-sm font-bold tabular-nums ${row == null ? 'text-red-600 dark:text-ctp-red' : 'text-heading'}`}>
                {row ? formatBRLCompact(row.pOut) : `Quebra`}
              </span>
              {row && <span className="text-[10px] text-muted block">Real: {formatBRLCompact(row.pReal)}</span>}
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

// ── Painel Renda ──────────────────────────────────────────────

function RendaPanel({ inputs, projection, monthlySpend }: Pick<Props, 'inputs' | 'projection' | 'monthlySpend'>) {
  const { monthlyIncome } = projection;
  const [showAnnual, setShowAnnual] = useState(false);

  if (!monthlyIncome) return (
    <Panel title="Renda" flex>
      <p className="text-xs text-muted">Projete para ver a renda.</p>
    </Panel>
  );

  const { brutaMensal, liquidaMensal, realMensal, brutaAnual, liquidaAnual, realAnual,
    safeWithdrawalMensal, safeWithdrawalAnual } = monthlyIncome;

  return (
    <Panel
      title="Renda"
      icon={
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      }
      actions={[{
        icon: <span className="text-[10px] font-mono">{showAnnual ? 'Mês' : 'Ano'}</span>,
        label: showAnnual ? 'Ver mensal' : 'Ver anual',
        onClick: () => setShowAnnual(!showAnnual),
        active: showAnnual,
      }]}
      info="Rendimentos do Ano 1 da projeção. Toggle Mês/Ano para alternar."
      flex
    >
      <div className="space-y-0">
        <MetricRow
          label="Renda bruta"
          value={formatBRL(showAnnual ? brutaAnual : brutaMensal)}
          sub={showAnnual ? undefined : `Anual: ${formatBRLCompact(brutaAnual)}`}
          tooltipContent={{
            label: 'Renda bruta',
            definition: 'Rendimento nominal antes de IR e fees.',
            formula: 'patrimônio × retornoAnual',
          }}
        />
        <MetricRow
          label="Renda líquida"
          value={formatBRL(showAnnual ? liquidaAnual : liquidaMensal)}
          sub={showAnnual ? undefined : `Anual: ${formatBRLCompact(liquidaAnual)}`}
          variant="green"
          tooltipContent={{
            label: 'Renda líquida',
            definition: 'Após IR e fees de administração.',
            formula: 'rBruto − IR − fee',
            premises: [`IR: ${formatPct(inputs.imposto)}`],
          }}
        />
        <MetricRow
          label="Renda real"
          value={formatBRL(showAnnual ? realAnual : realMensal)}
          sub="Ajustado pela inflação"
          variant="blue"
          tooltipContent={{
            label: 'Renda real',
            definition: 'Poder de compra da renda líquida descontando a inflação.',
            formula: 'rendaLíquida / (1 + inflação)',
            premises: [`Inflação: ${formatPct(inputs.inflacao)}`],
          }}
        />
        {safeWithdrawalMensal !== undefined && (
          <MetricRow
            label="Saque seguro"
            value={formatBRL(showAnnual ? (safeWithdrawalAnual ?? 0) : safeWithdrawalMensal)}
            sub={`${formatPct(inputs.safeWithdrawal?.percentualAnual ?? 4)} a.a.`}
            variant="yellow"
            tooltipContent={{
              label: 'Saque seguro',
              definition: 'Valor retirado com baixo risco de corroer o patrimônio no longo prazo.',
              formula: `patrimônio × ${formatPct(inputs.safeWithdrawal?.percentualAnual ?? 4)} ÷ 12`,
            }}
          />
        )}
      </div>

      {/* Gasto vs renda */}
      {monthlyIncome && (
        <div className="mt-3 pt-3 border-t border-faint">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">Gasto vs Renda líq.</span>
          </div>
          <div className="h-2 rounded-full bg-card-alt overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                (liquidaMensal > 0 ? Math.min(monthlySpend / liquidaMensal, 1) * 100 : 100) > 80
                  ? 'bg-red-500 dark:bg-ctp-red'
                  : 'bg-emerald-500 dark:bg-ctp-green'
              }`}
              style={{ width: `${Math.min((liquidaMensal > 0 ? (monthlySpend / liquidaMensal) * 100 : 100), 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1 text-[11px] text-muted">
            <span>Gasto: {formatBRLCompact(monthlySpend)}/mês</span>
            <span>Renda líq.: {formatBRLCompact(liquidaMensal)}/mês</span>
          </div>
        </div>
      )}
    </Panel>
  );
}

// ── OverviewSection (principal) ────────────────────────────────

export default function OverviewSection({ inputs, projection, monthlySpend, portfolioResult, focusMode }: Props) {
  const { brokeYear } = projection;

  return (
    <div className="flex flex-col h-full gap-3 p-3 overflow-hidden">

      {/* Alerta de quebra (condicional, não ocupa espaço se inexistente) */}
      {brokeYear != null && (
        <div className="shrink-0 flex items-center gap-3 px-4 py-2 rounded-xl bg-red-50 dark:bg-ctp-red/10 border border-red-200 dark:border-ctp-red/30">
          <div className="w-6 h-6 rounded-lg bg-red-100 dark:bg-ctp-red/20 flex items-center justify-center shrink-0">
            <svg className="w-3.5 h-3.5 text-red-600 dark:text-ctp-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-red-800 dark:text-ctp-red">
            Quebra patrimonial no ano <strong>{brokeYear}</strong> — revise gastos, retorno ou patrimônio inicial.
          </p>
        </div>
      )}

      {/* Top row: 3 colunas */}
      <div className="flex gap-3 min-h-0" style={{ flex: '0 0 auto', height: 'clamp(240px, 42vh, 340px)' }}>
        {/* Resumo */}
        <div className="flex flex-col" style={{ width: '26%' }}>
          <SummaryPanel inputs={inputs} projection={projection} monthlySpend={monthlySpend} portfolioResult={portfolioResult} />
        </div>

        {/* Performance chart */}
        <div className="flex flex-col flex-1 min-w-0">
          <Panel
            title="Performance"
            icon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
            info="Evolução do patrimônio ao longo do tempo. Nominal = valor corrente; Real = poder de compra ajustado pela inflação."
            noPad
            expandable
            flex
          >
            <div className="h-full p-3">
              <ProjectionChart projection={projection} />
            </div>
          </Panel>
        </div>

        {/* Renda */}
        {!focusMode && (
          <div className="flex flex-col" style={{ width: '22%' }}>
            <RendaPanel inputs={inputs} projection={projection} monthlySpend={monthlySpend} />
          </div>
        )}
      </div>

      {/* Bottom row: Carteira ou Tabela de projeção resumida */}
      {!focusMode && (
        <div className="flex-1 min-h-0">
          {portfolioResult ? (
            <Panel
              title="Carteira / Alocação"
              icon={
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
              }
              info="Detalhamento por classe de ativo: renda bruta, IR por classe, renda líquida."
              noPad
              expandable
              flex
            >
              <div className="overflow-y-auto h-full p-3">
                <AllocationBreakdown portfolioResult={portfolioResult} patrimonio={inputs.patrimonio} />
              </div>
            </Panel>
          ) : (
            <Panel
              title="Projeção"
              icon={
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              }
              info="Tabela ano a ano. Acesse 'Projeções' no menu para análise completa e Monte Carlo."
              noPad
              expandable
              flex
            >
              <div className="overflow-y-auto h-full">
                <ProjectionTable projection={projection} />
              </div>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}
