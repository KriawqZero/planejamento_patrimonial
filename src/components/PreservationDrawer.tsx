/**
 * PreservationDrawer — Drawer com detalhes do "Saque máx. preservando poder de compra".
 * Mostra: gráfico patrimônio real ao longo do tempo, métricas-chave, premissas e
 * controles de configuração (regra, horizonte).
 */
import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ReferenceLine, ResponsiveContainer, Legend,
} from 'recharts';
import type { PreservationResult, PreservationConfig } from '../types';
import { formatBRL, formatBRLCompact, formatPct } from '../utils/format';

interface Props {
  open: boolean;
  onClose: () => void;
  result: PreservationResult;
  p0: number;
  safeWithdrawalMonthly?: number;
  currentConfig: PreservationConfig;
  onConfigChange: (cfg: PreservationConfig) => void;
}

const HORIZON_OPTIONS: { label: string; value: number }[] = [
  { label: '10a', value: 10 },
  { label: '20a', value: 20 },
  { label: '30a', value: 30 },
  { label: '50a', value: 50 },
];

export default function PreservationDrawer({
  open,
  onClose,
  result,
  p0,
  safeWithdrawalMonthly,
  currentConfig,
  onConfigChange,
}: Props) {
  const [activeTab, setActiveTab] = useState<'chart' | 'table' | 'premises'>('chart');

  if (!open) return null;

  const { diagnostics, maxMonthlyWithdrawal, rule, horizonYears } = result;
  const {
    finalRealWealth, minRealWealth, effectiveAnnualNetReturn,
    p0Real, assumptionsSummary, realWealthPath, bindingConstraintYear,
  } = diagnostics;

  // Formatar dados do gráfico
  const chartData = realWealthPath.map((v, idx) => ({
    ano: idx,
    real: Math.round(v),
    referencia: Math.round(p0Real),
  }));

  const finalOk = finalRealWealth >= p0Real * (currentConfig.minRealFloor ?? 1.0);
  const preservation90 = finalRealWealth >= p0Real * 0.9;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="relative ml-auto w-full max-w-2xl bg-card border-l border-outline shadow-2xl flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-start justify-between px-5 pt-5 pb-4 border-b border-outline">
          <div>
            <h2 className="text-base font-bold text-heading flex items-center gap-2">
              <span className="text-emerald-500">🛡</span>
              Saque máx. preservando poder de compra
            </h2>
            <p className="text-xs text-muted mt-1">
              Maior retirada mensal mantendo o patrimônio real ≥ P₀
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted hover:text-heading transition-colors p-1 rounded-lg hover:bg-card-alt -mt-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Config bar */}
        <div className="shrink-0 flex items-center gap-4 px-5 py-3 bg-card-alt/50 border-b border-faint">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted font-medium">Critério:</span>
            <div className="flex rounded-lg border border-outline overflow-hidden">
              {(['end', 'path'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => onConfigChange({ ...currentConfig, rule: r })}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                    rule === r
                      ? 'bg-brand text-brand-fg'
                      : 'text-muted hover:bg-card hover:text-heading'
                  }`}
                >
                  {r === 'end' ? 'Fim' : 'Caminho'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted font-medium">Horizonte:</span>
            <div className="flex rounded-lg border border-outline overflow-hidden">
              {HORIZON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onConfigChange({ ...currentConfig, horizonYears: opt.value })}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                    horizonYears === opt.value
                      ? 'bg-brand text-brand-fg'
                      : 'text-muted hover:bg-card hover:text-heading'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* KPI summary */}
        <div className="shrink-0 grid grid-cols-3 gap-3 px-5 py-4 border-b border-faint">
          <div className="bg-card-alt rounded-xl p-3 border border-outline">
            <div className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-1">
              Saque máx. mensal
            </div>
            <div className={`text-xl font-bold tabular-nums ${maxMonthlyWithdrawal > 0 ? 'text-emerald-600 dark:text-ctp-green' : 'text-red-500 dark:text-ctp-red'}`}>
              {formatBRL(maxMonthlyWithdrawal)}
            </div>
            <div className="text-[10px] text-muted mt-0.5">
              R$ de hoje (poder de compra fixo)
            </div>
          </div>

          {safeWithdrawalMonthly !== undefined && (
            <div className="bg-card-alt rounded-xl p-3 border border-outline">
              <div className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-1">
                Saque seguro (4% a.a.)
              </div>
              <div className="text-xl font-bold tabular-nums text-amber-600 dark:text-ctp-yellow">
                {formatBRL(safeWithdrawalMonthly)}
              </div>
              <div className={`text-[10px] mt-0.5 font-medium ${maxMonthlyWithdrawal >= safeWithdrawalMonthly ? 'text-emerald-600 dark:text-ctp-green' : 'text-red-500 dark:text-ctp-red'}`}>
                {maxMonthlyWithdrawal >= safeWithdrawalMonthly
                  ? `+${formatBRL(maxMonthlyWithdrawal - safeWithdrawalMonthly)} a mais`
                  : `${formatBRL(safeWithdrawalMonthly - maxMonthlyWithdrawal)} a menos`}
              </div>
            </div>
          )}

          <div className="bg-card-alt rounded-xl p-3 border border-outline">
            <div className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-1">
              Patrimônio real final
            </div>
            <div className={`text-xl font-bold tabular-nums ${finalOk ? 'text-emerald-600 dark:text-ctp-green' : 'text-red-500 dark:text-ctp-red'}`}>
              {formatBRLCompact(finalRealWealth)}
            </div>
            <div className={`text-[10px] mt-0.5 ${preservation90 ? 'text-muted' : 'text-amber-500 dark:text-ctp-yellow'}`}>
              {formatPct((finalRealWealth / p0Real) * 100, 1)} de P₀
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="shrink-0 flex border-b border-faint px-5">
          {(['chart', 'table', 'premises'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${
                activeTab === tab
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-heading'
              }`}
            >
              {tab === 'chart' ? 'Gráfico' : tab === 'table' ? 'Tabela' : 'Premissas'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === 'chart' && (
            <div className="space-y-4">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-faint" />
                    <XAxis
                      dataKey="ano"
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) => `Ano ${v}`}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) => formatBRLCompact(v)}
                      width={68}
                    />
                    <RechartsTooltip
                      formatter={(value, name) => [
                        typeof value === 'number' ? formatBRL(value) : String(value),
                        name === 'real' ? 'Patrimônio real' : 'Referência (P₀)',
                      ]}
                      labelFormatter={(ano) => `Ano ${ano}`}
                    />
                    <Legend
                      formatter={(value) =>
                        value === 'real' ? 'Patrimônio real' : 'Referência (P₀)'
                      }
                    />
                    <ReferenceLine
                      y={p0Real}
                      stroke="#f59e0b"
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                    <Line
                      type="monotone"
                      dataKey="real"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="referencia"
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {bindingConstraintYear !== null && (
                <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-ctp-yellow/10 rounded-xl border border-amber-200 dark:border-ctp-yellow/20 text-xs">
                  <span className="text-amber-500 shrink-0 mt-0.5">⚠</span>
                  <div className="text-amber-700 dark:text-ctp-yellow">
                    <span className="font-semibold">Restrição ativa no Ano {bindingConstraintYear}:</span>{' '}
                    neste ano o patrimônio real atingiu o piso configurado.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-card-alt rounded-xl border border-outline space-y-1.5">
                  <div className="font-semibold text-heading mb-1">Métricas do caminho</div>
                  <div className="flex justify-between">
                    <span className="text-muted">Mínimo real atingido</span>
                    <span className="tabular-nums font-medium">{formatBRLCompact(minRealWealth)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Real final</span>
                    <span className="tabular-nums font-medium">{formatBRLCompact(finalRealWealth)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Var. % do P₀</span>
                    <span className={`tabular-nums font-medium ${finalOk ? 'text-emerald-600 dark:text-ctp-green' : 'text-red-500 dark:text-ctp-red'}`}>
                      {formatPct(((finalRealWealth - p0Real) / p0Real) * 100, 1)}
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-card-alt rounded-xl border border-outline space-y-1.5">
                  <div className="font-semibold text-heading mb-1">Retorno efetivo</div>
                  <div className="flex justify-between">
                    <span className="text-muted">Líquido nominal</span>
                    <span className="tabular-nums font-medium">{formatPct(effectiveAnnualNetReturn * 100, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Critério</span>
                    <span className="font-medium">{rule === 'end' ? 'Preserva no fim' : 'Preserva ao longo'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Horizonte</span>
                    <span className="font-medium">{horizonYears} anos</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'table' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-outline">
                    <th className="text-left py-2 pr-3 text-muted font-semibold">Ano</th>
                    <th className="text-right py-2 px-3 text-muted font-semibold">Pat. real</th>
                    <th className="text-right py-2 px-3 text-muted font-semibold">vs P₀</th>
                    <th className="text-right py-2 pl-3 text-muted font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-faint">
                  {realWealthPath.map((v, idx) => {
                    const pct = (v / p0Real) * 100;
                    const ok = v >= p0Real * (currentConfig.minRealFloor ?? 1.0);
                    return (
                      <tr key={idx} className="hover:bg-card-alt/50 transition-colors">
                        <td className="py-1.5 pr-3 font-medium text-body">
                          {idx === 0 ? 'Início' : `Ano ${idx}`}
                        </td>
                        <td className="py-1.5 px-3 tabular-nums text-right font-medium">
                          {formatBRLCompact(v)}
                        </td>
                        <td className={`py-1.5 px-3 tabular-nums text-right font-medium ${
                          pct >= 100 ? 'text-emerald-600 dark:text-ctp-green' :
                          pct >= 90  ? 'text-amber-600 dark:text-ctp-yellow' :
                          'text-red-500 dark:text-ctp-red'
                        }`}>
                          {formatPct(pct, 1)}
                        </td>
                        <td className="py-1.5 pl-3 text-right">
                          {idx > 0 && (
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              ok ? 'bg-emerald-100 dark:bg-ctp-green/20 text-emerald-700 dark:text-ctp-green'
                                 : 'bg-red-100 dark:bg-ctp-red/20 text-red-600 dark:text-ctp-red'
                            }`}>
                              {ok ? '✓' : '✗'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'premises' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-ctp-blue/10 rounded-xl border border-blue-200 dark:border-ctp-blue/20 text-xs">
                <div className="font-semibold text-blue-700 dark:text-ctp-blue mb-2">
                  Como funciona o saque máx. preservando poder de compra
                </div>
                <p className="text-blue-600 dark:text-ctp-blue/80 leading-relaxed">
                  A busca binária encontra o maior saque mensal em R$ de hoje (poder de compra
                  constante) tal que o patrimônio real — ajustado pela inflação acumulada — não
                  caia abaixo do piso configurado. Em meses futuros, o valor nominal do saque cresce
                  com a inflação, mas o poder de compra permanece fixo.
                </p>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-ctp-yellow/10 rounded-xl border border-amber-200 dark:border-ctp-yellow/20 text-xs">
                <div className="font-semibold text-amber-700 dark:text-ctp-yellow mb-2">
                  Diferença em relação ao saque seguro (4% a.a.)
                </div>
                <p className="text-amber-600 dark:text-ctp-yellow/80 leading-relaxed">
                  O saque seguro (regra dos 4%) é um percentual fixo do patrimônio — simples e
                  amplamente estudado. Porém, não garante que o patrimônio real seja preservado:
                  em cenários de inflação alta ou retorno baixo, o real pode cair mesmo com 4%.
                  Este cálculo impõe diretamente a restrição de preservação real.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-heading uppercase tracking-wider">
                  Premissas da simulação
                </div>
                <ul className="space-y-1.5">
                  {assumptionsSummary.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <span className="text-brand mt-0.5 shrink-0">·</span>
                      <span className="text-body">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-card-alt rounded-xl border border-outline text-xs space-y-1.5">
                <div className="font-semibold text-heading">Glossário</div>
                <div><span className="text-muted">Saque real constante:</span>{' '}
                  <span className="text-body">mesmo poder de compra todo mês; nominal cresce com inflação</span>
                </div>
                <div><span className="text-muted">Critério "fim":</span>{' '}
                  <span className="text-body">patrimônio real no ano {horizonYears} ≥ P₀</span>
                </div>
                <div><span className="text-muted">Critério "caminho":</span>{' '}
                  <span className="text-body">patrimônio real em TODOS os anos ≥ P₀ (mais rígido)</span>
                </div>
                <div><span className="text-muted">P₀ = {formatBRL(p0)}:</span>{' '}
                  <span className="text-body">referência de preservação (patrimônio hoje)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
