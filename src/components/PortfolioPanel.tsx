import { useState } from 'react';
import type { PortfolioAllocation, ScenarioInputs, PortfolioComputedResult } from '../types';
import { formatPct, formatBRL } from '../utils/format';
import { weightedReturn, weightedVolatility, computePortfolioFromAllocation } from '../engine/compute';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

const DEFAULT_PORTFOLIO: PortfolioAllocation = {
  rendaFixa: 40,
  acoes: 40,
  caixa: 10,
  exterior: 10,
  returnRendaFixa: 12,
  returnAcoes: 18,
  returnCaixa: 11,
  returnExterior: 10,
  volRendaFixa: 3,
  volAcoes: 20,
  volCaixa: 1,
  volExterior: 15,
  // IR padrão por classe
  taxRendaFixa: 15,
  taxAcoes: 15,
  taxCaixa: 15,
  taxExterior: 15,
};

const CLASSES = [
  { key: 'rendaFixa', label: 'Renda Fixa',
    color: 'text-blue-600 dark:text-ctp-blue', bg: 'bg-blue-500 dark:bg-ctp-blue',
    taxKey: 'taxRendaFixa' as const, feeKey: 'feeRendaFixa' as const },
  { key: 'acoes',     label: 'Ações',
    color: 'text-emerald-600 dark:text-ctp-green', bg: 'bg-emerald-500 dark:bg-ctp-green',
    taxKey: 'taxAcoes' as const, feeKey: 'feeAcoes' as const },
  { key: 'caixa',     label: 'Caixa',
    color: 'text-slate-600 dark:text-ctp-subtext0', bg: 'bg-slate-400 dark:bg-ctp-overlay1',
    taxKey: 'taxCaixa' as const, feeKey: 'feeCaixa' as const },
  { key: 'exterior',  label: 'Exterior',
    color: 'text-purple-600 dark:text-ctp-mauve', bg: 'bg-purple-500 dark:bg-ctp-mauve',
    taxKey: 'taxExterior' as const, feeKey: 'feeExterior' as const },
] as const;

type ClassKey = 'rendaFixa' | 'acoes' | 'caixa' | 'exterior';
const RETURN_KEYS: Record<ClassKey, keyof PortfolioAllocation> = {
  rendaFixa: 'returnRendaFixa', acoes: 'returnAcoes', caixa: 'returnCaixa', exterior: 'returnExterior',
};
const VOL_KEYS: Record<ClassKey, keyof PortfolioAllocation> = {
  rendaFixa: 'volRendaFixa', acoes: 'volAcoes', caixa: 'volCaixa', exterior: 'volExterior',
};

export default function PortfolioPanel({ inputs, onChange }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const portfolio = inputs.portfolio ?? DEFAULT_PORTFOLIO;

  const total = CLASSES.reduce((s, c) => s + portfolio[c.key as ClassKey], 0);
  const wReturn = weightedReturn(portfolio) * 100;
  const wVol    = weightedVolatility(portfolio) * 100;
  const validAllocation = Math.abs(total - 100) <= 1;

  const isActive = Boolean(inputs.portfolio);

  // Computed breakdown (usa patrimônio real do cenário)
  const globalFeeRate = (inputs.taxConfig?.feeAnual ?? 0) / 100;
  const computed: PortfolioComputedResult | null = isActive
    ? computePortfolioFromAllocation(portfolio, inputs.patrimonio, globalFeeRate)
    : null;

  const set = (p: Partial<PortfolioAllocation>) =>
    onChange({ ...inputs, portfolio: { ...portfolio, ...p } });

  const clearPortfolio = () =>
    onChange({ ...inputs, portfolio: undefined });

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">Alocação</span>
          {isActive && (
            <span className="text-xs bg-brand/10 text-brand px-2 py-0.5 rounded-full">
              {formatPct(wReturn, 1)} bruto · {computed ? formatPct(computed.portfolioReturnNetAnnual * 100, 1) + ' líq.' : ''}
            </span>
          )}
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-faint space-y-4">
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-muted">
              {isActive
                ? 'Alocação ativa: retorno e IR calculados por classe.'
                : 'Desativado: usando retorno manual dos parâmetros.'}
            </p>
            <button
              onClick={() => isActive ? clearPortfolio() : onChange({ ...inputs, portfolio: DEFAULT_PORTFOLIO })}
              className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors ${
                isActive
                  ? 'text-red-500 dark:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10'
                  : 'text-brand hover:bg-brand/5'
              }`}
            >
              {isActive ? 'Desativar' : 'Ativar'}
            </button>
          </div>

          {/* Barra visual de alocação */}
          <div className="flex rounded-full overflow-hidden h-3 gap-0.5">
            {CLASSES.map((c) => {
              const pct = total > 0 ? (portfolio[c.key as ClassKey] / total) * 100 : 25;
              return (
                <div key={c.key} className={c.bg} style={{ width: `${pct}%` }} title={`${c.label}: ${portfolio[c.key as ClassKey]}%`} />
              );
            })}
          </div>

          {/* Sliders por classe */}
          <div className="space-y-4">
            {CLASSES.map((c) => {
              const ck = c.key as ClassKey;
              const pct = portfolio[ck];
              const ret = portfolio[RETURN_KEYS[ck]] as number;
              const vol = portfolio[VOL_KEYS[ck]] as number;
              const tax = portfolio[c.taxKey] ?? 15;
              const fee = portfolio[c.feeKey];

              return (
                <div key={c.key} className="space-y-1.5 border-b border-faint pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${c.color}`}>{c.label}</span>
                    <span className="text-xs text-muted">{pct}% · {formatPct(ret, 1)} bruto</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-subtle">Alocação %</label>
                      <input type="number" min={0} max={100} step={5} value={pct}
                        onChange={(e) => set({ [ck]: Number(e.target.value) || 0 })}
                        className="w-full border border-outline rounded-lg px-2 py-1.5 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                    </div>
                    <div>
                      <label className="text-xs text-subtle">Retorno % bruto</label>
                      <input type="number" min={0} max={50} step={0.5} value={ret}
                        onChange={(e) => set({ [RETURN_KEYS[ck]]: Number(e.target.value) || 0 })}
                        className="w-full border border-outline rounded-lg px-2 py-1.5 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                    </div>
                    <div>
                      <label className="text-xs text-subtle">IR % (rendimento)</label>
                      <input type="number" min={0} max={40} step={0.5} value={tax}
                        onChange={(e) => set({ [c.taxKey]: Number(e.target.value) || 0 })}
                        className="w-full border border-outline rounded-lg px-2 py-1.5 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                    </div>
                    <div>
                      <label className="text-xs text-subtle">Volatilidade %</label>
                      <input type="number" min={0} max={50} step={1} value={vol}
                        onChange={(e) => set({ [VOL_KEYS[ck]]: Number(e.target.value) || 0 })}
                        className="w-full border border-outline rounded-lg px-2 py-1.5 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                    </div>
                    <div>
                      <label className="text-xs text-subtle">Fee % a.a. (opcional)</label>
                      <input type="number" min={0} max={5} step={0.1}
                        value={fee ?? ''}
                        placeholder={`global (${inputs.taxConfig?.feeAnual ?? 0}%)`}
                        onChange={(e) => {
                          const v = e.target.value === '' ? undefined : Number(e.target.value);
                          set({ [c.feeKey]: v });
                        }}
                        className="w-full border border-outline rounded-lg px-2 py-1.5 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className={`rounded-xl border p-3 ${
            !validAllocation
              ? 'bg-amber-50 border-amber-200 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30'
              : 'bg-card-alt border-faint'
          }`}>
            <div className="flex justify-between text-xs">
              <span className="text-subtle">Total alocado</span>
              <span className={`font-bold ${!validAllocation ? 'text-amber-600 dark:text-ctp-yellow' : 'text-heading'}`}>{formatPct(total, 0)}</span>
            </div>
            {!validAllocation && (
              <p className="text-xs text-amber-600 dark:text-ctp-yellow mt-1 font-medium">
                ⚠️ Soma deve ser 100%. Diferença: {(total - 100).toFixed(0)}%
              </p>
            )}
            <div className="flex justify-between text-xs mt-1">
              <span className="text-subtle">Retorno bruto ponderado</span>
              <span className="font-bold text-heading">{formatPct(wReturn, 2)} a.a.</span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-subtle">Vol. ponderada (corr=0)</span>
              <span className="font-bold text-heading">{formatPct(wVol, 2)}</span>
            </div>
            {computed && (
              <>
                <div className="flex justify-between text-xs mt-1">
                  <span className="text-subtle">IR efetivo ponderado</span>
                  <span className="font-bold text-heading">{formatPct(computed.effectiveTaxRate * 100, 2)}</span>
                </div>
                <div className="flex justify-between text-xs mt-1">
                  <span className="text-subtle">Retorno líquido efetivo</span>
                  <span className="font-bold text-emerald-600 dark:text-ctp-green">{formatPct(computed.portfolioReturnNetAnnual * 100, 2)} a.a.</span>
                </div>
              </>
            )}
          </div>

          {/* Breakdown por classe (quando ativo e com patrimônio) */}
          {isActive && computed && inputs.patrimonio > 0 && (
            <div>
              <button
                onClick={() => setShowBreakdown(!showBreakdown)}
                className="text-xs text-brand hover:underline flex items-center gap-1"
              >
                {showBreakdown ? '▲' : '▼'} Detalhamento por classe
              </button>
              {showBreakdown && (
                <div className="mt-2 overflow-x-auto rounded-xl border border-faint">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-card-alt">
                        <th className="text-left px-3 py-2 text-subtle font-semibold">Classe</th>
                        <th className="text-right px-2 py-2 text-subtle font-semibold">Peso</th>
                        <th className="text-right px-2 py-2 text-subtle font-semibold">R. Bruta/ano</th>
                        <th className="text-right px-2 py-2 text-subtle font-semibold">IR/ano</th>
                        <th className="text-right px-2 py-2 text-subtle font-semibold">R. Líq./ano</th>
                        <th className="text-right px-2 py-2 text-subtle font-semibold">R. Líq./mês</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-faint">
                      {computed.perClass.map((cls) => (
                        <tr key={cls.assetClassId} className="hover:bg-card-alt/50">
                          <td className="px-3 py-2 font-medium text-body">{cls.label}</td>
                          <td className="px-2 py-2 text-right text-subtle">{formatPct(cls.weight * 100, 0)}</td>
                          <td className="px-2 py-2 text-right text-body">{formatBRL(cls.incomeGrossAnnual)}</td>
                          <td className="px-2 py-2 text-right text-red-500 dark:text-ctp-red">
                            -{formatBRL(cls.taxPaidAnnual)}
                            <span className="block text-subtle">{formatPct(cls.incomeTaxRate * 100, 0)}</span>
                          </td>
                          <td className="px-2 py-2 text-right text-emerald-600 dark:text-ctp-green font-semibold">
                            {formatBRL(cls.incomeNetAnnual)}
                          </td>
                          <td className="px-2 py-2 text-right text-emerald-600 dark:text-ctp-green">
                            {formatBRL(cls.incomeNetAnnual / 12)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-card-alt font-bold border-t-2 border-outline">
                        <td className="px-3 py-2 text-heading">Total</td>
                        <td className="px-2 py-2 text-right text-heading">100%</td>
                        <td className="px-2 py-2 text-right text-heading">{formatBRL(computed.totalIncomeGross)}</td>
                        <td className="px-2 py-2 text-right text-red-500 dark:text-ctp-red">
                          -{formatBRL(computed.totalTaxPaid)}
                        </td>
                        <td className="px-2 py-2 text-right text-emerald-600 dark:text-ctp-green">
                          {formatBRL(computed.totalIncomeNet)}
                        </td>
                        <td className="px-2 py-2 text-right text-emerald-600 dark:text-ctp-green">
                          {formatBRL(computed.totalIncomeNet / 12)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-subtle">
            ⚠️ Correlação entre classes assumida = 0 (MVP). Use volatilidade ponderada com cautela.
          </p>
        </div>
      )}
    </div>
  );
}
