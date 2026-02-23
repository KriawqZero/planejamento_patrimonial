/**
 * KpiBar — barra de KPIs sempre visível no header.
 * 5 métricas principais do cenário ativo com tooltip rich no hover.
 */
import { useState } from 'react';
import type { ProjectionResult, ScenarioInputs, PortfolioComputedResult, PreservationResult, PreservationConfig } from '../../types';
import { formatBRL, formatBRLCompact, formatPct } from '../../utils/format';
import TooltipRich from './TooltipRich';
import PreservationDrawer from '../../components/PreservationDrawer';

interface Props {
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
  portfolioResult?: PortfolioComputedResult;
  preservationResult?: PreservationResult;
  onPreservationConfigChange?: (cfg: PreservationConfig) => void;
}

interface ChipProps {
  label: string;
  value: string;
  sub?: string;
  variant?: 'default' | 'green' | 'red' | 'yellow' | 'blue';
  tooltip: Parameters<typeof TooltipRich>[0]['content'];
  onClick?: () => void;
}

function Chip({ label, value, sub, variant = 'default', tooltip, onClick }: ChipProps) {
  const variants = {
    default: 'border-outline text-heading',
    green:   'border-emerald-200 dark:border-ctp-green/30 text-emerald-700 dark:text-ctp-green',
    red:     'border-red-200 dark:border-ctp-red/30 text-red-600 dark:text-ctp-red',
    yellow:  'border-amber-200 dark:border-ctp-yellow/30 text-amber-700 dark:text-ctp-yellow',
    blue:    'border-blue-200 dark:border-ctp-blue/30 text-blue-700 dark:text-ctp-blue',
  };

  return (
    <TooltipRich content={tooltip} position="bottom">
      <button
        onClick={onClick}
        className={`flex flex-col items-end px-3 py-1 rounded-lg border bg-card/80 backdrop-blur hover:bg-card-alt transition-all ${variants[variant]} ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted leading-none mb-0.5">
          {label}
        </span>
        <span className={`text-sm font-bold leading-none tabular-nums ${variants[variant].split(' ')[2] || 'text-heading'}`}>
          {value}
        </span>
        {sub && (
          <span className="text-[10px] text-muted/80 leading-none mt-0.5">{sub}</span>
        )}
      </button>
    </TooltipRich>
  );
}

export default function KpiBar({
  inputs, projection, monthlySpend, portfolioResult,
  preservationResult, onPreservationConfigChange,
}: Props) {
  const [preservationDrawerOpen, setPreservationDrawerOpen] = useState(false);
  const { rows, brokeYear, monthlyIncome } = projection;
  const portfolioActive = Boolean(inputs.portfolio && portfolioResult);

  const retornoGrossDisplay = portfolioActive
    ? formatPct(portfolioResult!.portfolioReturnGrossAnnual * 100, 2)
    : formatPct(inputs.retornoAnual, 2);
  const retornoNetDisplay = portfolioActive
    ? formatPct(portfolioResult!.portfolioReturnNetAnnual * 100, 2)
    : formatPct(inputs.retornoAnual * (1 - inputs.imposto / 100), 2);

  const irAnual = portfolioActive
    ? (portfolioResult!.totalTaxPaid)
    : (inputs.patrimonio * (inputs.retornoAnual / 100) * (inputs.imposto / 100));

  const row10 = rows.find(r => r.year === 10);
  const patrimonioBroken = brokeYear !== null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
      {/* Patrimônio */}
      <Chip
        label="Patrimônio"
        value={formatBRLCompact(inputs.patrimonio)}
        sub={row10 ? `10a: ${formatBRLCompact(row10.pOut)}` : undefined}
        variant={patrimonioBroken ? 'red' : 'default'}
        tooltip={{
          label: 'Patrimônio inicial',
          definition: 'Valor total do patrimônio financeiro investido no início da simulação.',
          value: formatBRL(inputs.patrimonio),
          premises: [`${rows.length} anos de projeção`, brokeYear ? `⚠️ Quebra no ano ${brokeYear}` : '✅ Não quebra'],
        }}
      />

      {/* Renda Mensal Líquida */}
      {monthlyIncome && (
        <Chip
          label="Renda Líq./mês"
          value={formatBRLCompact(monthlyIncome.liquidaMensal)}
          sub={`Real: ${formatBRLCompact(monthlyIncome.realMensal)}`}
          variant="green"
          tooltip={{
            label: 'Renda mensal líquida (Ano 1)',
            definition: 'Rendimento mensal líquido após IR e fees, no primeiro ano da projeção.',
            value: formatBRL(monthlyIncome.liquidaMensal),
            formula: 'rBruto × (1 - IR) / 12',
            premises: [
              `Bruta: ${formatBRL(monthlyIncome.brutaMensal)}/mês`,
              `Real (inflação): ${formatBRL(monthlyIncome.realMensal)}/mês`,
              portfolioActive ? `IR ef. por classe: ${formatPct(portfolioResult!.effectiveTaxRate * 100, 1)}` : `IR: ${formatPct(inputs.imposto)}`,
            ],
            effectiveTaxRate: portfolioActive ? formatPct(portfolioResult!.effectiveTaxRate * 100, 1) : undefined,
          }}
        />
      )}

      {/* Retorno líquido */}
      <Chip
        label="Retorno líq."
        value={retornoNetDisplay}
        sub={`Bruto: ${retornoGrossDisplay}`}
        variant={portfolioActive ? 'blue' : 'default'}
        tooltip={{
          label: 'Retorno anual líquido',
          definition: portfolioActive
            ? 'Retorno calculado via alocação por classe, após IR efetivo ponderado e fees.'
            : 'Retorno nominal bruto, menos IR e taxas de administração.',
          formula: portfolioActive
            ? 'Σ(peso_i × retorno_i) − IR_efetivo − fee'
            : 'retornoAnual × (1 − IR) − feeAnual',
          premises: portfolioActive
            ? portfolioResult!.perClass.map(c => `${c.label}: ${formatPct(c.returnAnnualGross * 100, 1)} bruto / IR ${formatPct(c.incomeTaxRate * 100, 0)}`)
            : [`IR: ${formatPct(inputs.imposto)}`, `Fee: ${formatPct(inputs.taxConfig?.feeAnual ?? 0)}`],
          effectiveTaxRate: portfolioActive ? formatPct(portfolioResult!.effectiveTaxRate * 100, 1) : undefined,
        }}
      />

      {/* Imposto total */}
      <Chip
        label="IR/ano"
        value={formatBRLCompact(irAnual)}
        sub={portfolioActive ? `IR ef. ${formatPct(portfolioResult!.effectiveTaxRate * 100, 1)}` : undefined}
        variant="red"
        tooltip={{
          label: 'Imposto de renda anual (Ano 1)',
          definition: portfolioActive
            ? 'Total de IR pago sobre rendimentos, calculado por classe de ativo.'
            : 'IR sobre rendimentos — alíquota efetiva aplicada sobre o rendimento bruto.',
          value: formatBRL(irAnual),
          formula: portfolioActive ? 'Σ(renda_bruta_i × alíquota_i)' : 'rBruto × alíquota_IR',
          premises: portfolioActive
            ? portfolioResult!.perClass.map(c =>
                `${c.label}: ${formatBRL(c.taxPaidAnnual)}/ano (${formatPct(c.incomeTaxRate * 100, 0)})`
              )
            : [`Alíquota: ${formatPct(inputs.imposto)}`],
          effectiveTaxRate: portfolioActive ? formatPct(portfolioResult!.effectiveTaxRate * 100, 1) : undefined,
        }}
      />

      {/* Saque seguro */}
      {monthlyIncome?.safeWithdrawalMensal !== undefined && (
        <Chip
          label="Saque seguro"
          value={formatBRLCompact(monthlyIncome.safeWithdrawalMensal)}
          sub={`${formatPct(inputs.safeWithdrawal?.percentualAnual ?? 4)} a.a.`}
          variant="yellow"
          tooltip={{
            label: 'Saque seguro mensal',
            definition: 'Valor que pode ser retirado mensalmente com baixo risco de esgotar o patrimônio.',
            value: formatBRL(monthlyIncome.safeWithdrawalMensal),
            formula: `patrimônio × ${formatPct(inputs.safeWithdrawal?.percentualAnual ?? 4)} ÷ 12`,
            premises: [
              `Modo: ${inputs.safeWithdrawal?.mode === 'guardrails' ? 'Guardrails' : '% fixo'}`,
              `Anual: ${formatBRL((monthlyIncome.safeWithdrawalMensal ?? 0) * 12)}`,
            ],
          }}
        />
      )}

      {/* Saque máx. preservando poder de compra */}
      {preservationResult && (
        <Chip
          label="Saque máx. real"
          value={formatBRLCompact(preservationResult.maxMonthlyWithdrawal)}
          sub={`${preservationResult.rule === 'end' ? 'fim' : 'caminho'} · ${preservationResult.horizonYears}a`}
          variant={preservationResult.maxMonthlyWithdrawal > 0 ? 'green' : 'red'}
          onClick={() => setPreservationDrawerOpen(true)}
          tooltip={{
            label: 'Saque máx. preservando poder de compra',
            definition:
              'Maior retirada mensal (em R$ de hoje, poder de compra constante) tal que o patrimônio real não caia abaixo de P₀ no critério configurado.',
            formula: 'bisseção: max W | patrim_real[T] ≥ P₀',
            value: formatBRL(preservationResult.maxMonthlyWithdrawal),
            premises: [
              `Critério: ${preservationResult.rule === 'end' ? 'preserva no fim' : 'preserva ao longo'}`,
              `Horizonte: ${preservationResult.horizonYears} anos`,
              `Retorno líq. nominal: ${formatPct(preservationResult.diagnostics.effectiveAnnualNetReturn * 100, 2)}`,
              `Pat. real final: ${formatBRLCompact(preservationResult.diagnostics.finalRealWealth)}`,
              `Dif. vs saque seguro: ${monthlyIncome?.safeWithdrawalMensal !== undefined
                ? (preservationResult.maxMonthlyWithdrawal >= monthlyIncome.safeWithdrawalMensal
                    ? `+${formatBRL(preservationResult.maxMonthlyWithdrawal - monthlyIncome.safeWithdrawalMensal)}`
                    : `-${formatBRL(monthlyIncome.safeWithdrawalMensal - preservationResult.maxMonthlyWithdrawal)}`)
                : 'N/A'}`,
            ],
            effectiveTaxRate: formatPct(preservationResult.diagnostics.effectiveAnnualNetReturn < 0 ? 0 : 0),
          }}
        />
      )}

      {/* Status */}
      <Chip
        label={brokeYear ? `Quebra Ano ${brokeYear}` : 'Status'}
        value={brokeYear ? `Ano ${brokeYear}` : '✓ OK'}
        variant={brokeYear ? 'red' : 'green'}
        tooltip={{
          label: brokeYear ? `Quebra patrimonial no ano ${brokeYear}` : 'Patrimônio sustentável',
          definition: brokeYear
            ? 'Com os parâmetros atuais, o patrimônio se esgota neste ano.'
            : 'O patrimônio não se esgota dentro do horizonte de projeção.',
          premises: [
            `Horizonte: ${inputs.horizonte ?? 20} anos`,
            `Gasto mensal: ${formatBRL(monthlySpend)}`,
          ],
        }}
      />

      {/* Drawer de preservação (portal no KpiBar) */}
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
