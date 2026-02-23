/**
 * AllocationBreakdown — bloco "Detalhamento da Carteira" na dashboard principal.
 * Exibido apenas quando allocationEnabled (inputs.portfolio está definido).
 */
import type { PortfolioComputedResult } from '../types';
import { formatBRL, formatPct } from '../utils/format';

const CLASS_COLORS: Record<string, { bg: string; text: string; bar: string }> = {
  rendaFixa: {
    bg:   'bg-blue-50 dark:bg-ctp-blue/10',
    text: 'text-blue-700 dark:text-ctp-blue',
    bar:  'bg-blue-500 dark:bg-ctp-blue',
  },
  acoes: {
    bg:   'bg-emerald-50 dark:bg-ctp-green/10',
    text: 'text-emerald-700 dark:text-ctp-green',
    bar:  'bg-emerald-500 dark:bg-ctp-green',
  },
  caixa: {
    bg:   'bg-slate-50 dark:bg-ctp-overlay0/10',
    text: 'text-slate-600 dark:text-ctp-subtext0',
    bar:  'bg-slate-400 dark:bg-ctp-overlay1',
  },
  exterior: {
    bg:   'bg-purple-50 dark:bg-ctp-mauve/10',
    text: 'text-purple-700 dark:text-ctp-mauve',
    bar:  'bg-purple-500 dark:bg-ctp-mauve',
  },
};

function getColors(id: string) {
  return CLASS_COLORS[id] ?? { bg: 'bg-card-alt', text: 'text-body', bar: 'bg-brand' };
}

interface Props {
  portfolioResult: PortfolioComputedResult;
  patrimonio: number;
}

export default function AllocationBreakdown({ portfolioResult, patrimonio }: Props) {
  const { perClass, totalIncomeGross, totalTaxPaid, totalFeesPaid, totalIncomeNet,
    portfolioReturnGrossAnnual, portfolioReturnNetAnnual, effectiveTaxRate } = portfolioResult;

  if (patrimonio <= 0) return null;

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-faint flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="font-semibold text-heading text-sm uppercase tracking-wider">
            Detalhamento da Carteira
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-subtle">Bruto: <span className="font-semibold text-heading">{formatPct(portfolioReturnGrossAnnual * 100, 2)} a.a.</span></span>
          <span className="text-subtle">Líq.: <span className="font-semibold text-emerald-600 dark:text-ctp-green">{formatPct(portfolioReturnNetAnnual * 100, 2)} a.a.</span></span>
          <span className="text-subtle">IR ef.: <span className="font-semibold text-red-500 dark:text-ctp-red">{formatPct(effectiveTaxRate * 100, 1)}</span></span>
        </div>
      </div>

      {/* Barra visual de alocação */}
      <div className="px-5 pt-3">
        <div className="flex rounded-full overflow-hidden h-2.5 gap-0.5">
          {perClass.map((cls) => (
            <div
              key={cls.assetClassId}
              className={getColors(cls.assetClassId).bar}
              style={{ width: `${cls.weight * 100}%` }}
              title={`${cls.label}: ${formatPct(cls.weight * 100, 0)}`}
            />
          ))}
        </div>
      </div>

      {/* Cards por classe */}
      <div className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
          {perClass.map((cls) => {
            const colors = getColors(cls.assetClassId);
            return (
              <div key={cls.assetClassId}
                className={`rounded-xl border p-3.5 ${colors.bg} border-faint`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold uppercase tracking-wide ${colors.text}`}>
                    {cls.label}
                  </span>
                  <span className="text-xs text-subtle font-semibold">
                    {formatPct(cls.weight * 100, 0)}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-subtle">Retorno bruto</span>
                    <span className="font-semibold text-body">{formatPct(cls.returnAnnualGross * 100, 1)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-subtle">Renda bruta/ano</span>
                    <span className="font-semibold text-body">{formatBRL(cls.incomeGrossAnnual)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-subtle">IR ({formatPct(cls.incomeTaxRate * 100, 0)})</span>
                    <span className="font-semibold text-red-500 dark:text-ctp-red">
                      -{formatBRL(cls.taxPaidAnnual)}
                    </span>
                  </div>
                  {cls.feesPaidAnnual > 0 && (
                    <div className="flex justify-between text-xs">
                      <span className="text-subtle">Fee ({formatPct(cls.feeRate * 100, 1)})</span>
                      <span className="font-semibold text-red-400 dark:text-ctp-peach">
                        -{formatBRL(cls.feesPaidAnnual)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs border-t border-faint pt-1 mt-1">
                    <span className="font-semibold text-body">Renda líq./mês</span>
                    <span className={`font-bold ${colors.text}`}>
                      {formatBRL(cls.incomeNetAnnual / 12)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabela resumo totais */}
        <div className="overflow-x-auto rounded-xl border border-faint">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-card-alt">
                <th className="text-left px-3 py-2 text-subtle font-semibold">Classe</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">Peso</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">Renda Bruta/ano</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">IR/ano</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">Fee/ano</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">Renda Líq./ano</th>
                <th className="text-right px-3 py-2 text-subtle font-semibold">Renda Líq./mês</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-faint">
              {perClass.map((cls) => (
                <tr key={cls.assetClassId} className="hover:bg-card-alt/50 transition-colors">
                  <td className="px-3 py-2 font-medium text-body">{cls.label}</td>
                  <td className="px-3 py-2 text-right text-subtle">{formatPct(cls.weight * 100, 0)}</td>
                  <td className="px-3 py-2 text-right text-body">{formatBRL(cls.incomeGrossAnnual)}</td>
                  <td className="px-3 py-2 text-right text-red-500 dark:text-ctp-red">
                    -{formatBRL(cls.taxPaidAnnual)}
                    <span className="text-subtle ml-1">({formatPct(cls.incomeTaxRate * 100, 0)})</span>
                  </td>
                  <td className="px-3 py-2 text-right text-muted">
                    {cls.feesPaidAnnual > 0 ? `-${formatBRL(cls.feesPaidAnnual)}` : '—'}
                  </td>
                  <td className="px-3 py-2 text-right text-emerald-600 dark:text-ctp-green font-semibold">
                    {formatBRL(cls.incomeNetAnnual)}
                  </td>
                  <td className="px-3 py-2 text-right text-emerald-600 dark:text-ctp-green">
                    {formatBRL(cls.incomeNetAnnual / 12)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-card-alt font-bold border-t-2 border-outline">
                <td className="px-3 py-2 text-heading">Total</td>
                <td className="px-3 py-2 text-right text-heading">100%</td>
                <td className="px-3 py-2 text-right text-heading">{formatBRL(totalIncomeGross)}</td>
                <td className="px-3 py-2 text-right text-red-500 dark:text-ctp-red">
                  -{formatBRL(totalTaxPaid)}
                  <span className="text-subtle ml-1 font-normal">
                    ({formatPct(effectiveTaxRate * 100, 1)} ef.)
                  </span>
                </td>
                <td className="px-3 py-2 text-right text-muted">
                  {totalFeesPaid > 0 ? `-${formatBRL(totalFeesPaid)}` : '—'}
                </td>
                <td className="px-3 py-2 text-right text-emerald-600 dark:text-ctp-green text-sm">
                  {formatBRL(totalIncomeNet)}
                </td>
                <td className="px-3 py-2 text-right text-emerald-600 dark:text-ctp-green text-sm">
                  {formatBRL(totalIncomeNet / 12)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="text-xs text-subtle mt-3">
          Valores calculados sobre o patrimônio atual. IR e fees deduzidos por classe antes da agregação.
          Correlação entre classes assumida = 0 (MVP).
        </p>
      </div>
    </div>
  );
}
