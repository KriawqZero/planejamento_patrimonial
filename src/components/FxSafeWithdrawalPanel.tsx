import { useState } from 'react';
import type { ScenarioInputs, Currency, SafeWithdrawalConfig } from '../types';
import { CURRENCY_LABELS, DEFAULT_FX_RATES, defaultFXConfig } from '../engine/fx';
import { formatBRL, formatPct } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CAD'];

export default function FxSafeWithdrawalPanel({ inputs, onChange }: Props) {
  const [expanded, setExpanded] = useState(false);

  const fx = inputs.fxConfig ?? defaultFXConfig();
  const sw = inputs.safeWithdrawal;

  const setFx = (patch: Partial<typeof fx>) =>
    onChange({ ...inputs, fxConfig: { ...fx, ...patch } });

  const setSW = (patch: Partial<SafeWithdrawalConfig>) => {
    const base: SafeWithdrawalConfig = sw ?? {
      mode: 'percentual_fixo',
      percentualAnual: 4,
      guardrailsEnabled: false,
    };
    onChange({ ...inputs, safeWithdrawal: { ...base, ...patch } });
  };

  const removeSW = () => onChange({ ...inputs, safeWithdrawal: undefined });

  const swAnnual = sw ? inputs.patrimonio * (sw.percentualAnual / 100) : 0;

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">Moeda e Saque Seguro</span>
          {sw && (
            <span className="text-xs bg-amber-100 text-amber-700 dark:bg-ctp-yellow/15 dark:text-ctp-yellow px-2 py-0.5 rounded-full">
              Saque: {formatPct(sw.percentualAnual)} a.a.
            </span>
          )}
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-faint space-y-5">
          {/* FX Config */}
          <div className="mt-3 space-y-3">
            <p className="text-xs font-semibold text-subtle uppercase tracking-wide">Moeda Base</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted block mb-1">Moeda base do cenário</label>
                <select
                  value={fx.baseCurrency}
                  onChange={(e) => setFx({ baseCurrency: e.target.value as Currency })}
                  className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{CURRENCY_LABELS[c]}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* FX Rates */}
            <div className="rounded-xl bg-card-alt border border-faint p-3 space-y-2">
              <p className="text-xs text-muted">Taxas de câmbio (R$ por 1 unidade)</p>
              {CURRENCIES.filter((c) => c !== 'BRL').map((c) => (
                <div key={c} className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-body w-8">{c}</span>
                  <span className="text-xs text-muted flex-1">{CURRENCY_LABELS[c]}</span>
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                    <input
                      type="number" min={0.01} step={0.1}
                      value={fx.rates?.[c] ?? DEFAULT_FX_RATES[c]}
                      onChange={(e) => setFx({ rates: { ...fx.rates, [c]: Number(e.target.value) || DEFAULT_FX_RATES[c] } })}
                      className="w-full pl-7 pr-2 py-1.5 border border-outline rounded-lg text-xs bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                    />
                  </div>
                </div>
              ))}
              <p className="text-xs text-subtle">
                Valores são exibidos no hover de cards (tooltip de conversão).
              </p>
            </div>
          </div>

          <div className="border-t border-faint" />

          {/* Safe Withdrawal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-subtle uppercase tracking-wide">Saque Seguro</p>
              {sw ? (
                <button onClick={removeSW} className="text-xs text-red-500 dark:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10 px-2 py-1 rounded-lg transition-colors">
                  Desativar
                </button>
              ) : (
                <button onClick={() => setSW({})} className="text-xs text-brand hover:bg-brand/5 px-2 py-1 rounded-lg transition-colors">
                  Ativar
                </button>
              )}
            </div>

            {sw && (
              <>
                <div className="flex bg-faint rounded-xl p-1 gap-1">
                  <button
                    onClick={() => setSW({ mode: 'percentual_fixo' })}
                    className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${sw.mode === 'percentual_fixo' ? 'bg-card shadow-sm text-heading' : 'text-subtle hover:text-body'}`}
                  >
                    % Fixo
                  </button>
                  <button
                    onClick={() => setSW({ mode: 'guardrails' })}
                    className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${sw.mode === 'guardrails' ? 'bg-card shadow-sm text-heading' : 'text-subtle hover:text-body'}`}
                  >
                    Guardrails
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted block mb-1">Percentual ao ano (%)</label>
                    <input
                      type="number" min={1} max={20} step={0.1}
                      value={sw.percentualAnual}
                      onChange={(e) => setSW({ percentualAnual: Number(e.target.value) || 4 })}
                      className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <div>
                      <p className="text-xs text-muted">Saque anual estimado</p>
                      <p className="text-sm font-bold text-amber-600 dark:text-ctp-yellow">{formatBRL(swAnnual)}</p>
                      <p className="text-xs text-muted">{formatBRL(swAnnual / 12)}/mês</p>
                    </div>
                  </div>
                </div>

                {sw.mode === 'guardrails' && (
                  <>
                    <div className="flex items-center gap-3">
                      <input type="checkbox"
                        checked={sw.guardrailsEnabled}
                        onChange={(e) => setSW({ guardrailsEnabled: e.target.checked })}
                        id="guardrails-enabled"
                        className="w-4 h-4 rounded accent-brand"
                      />
                      <label htmlFor="guardrails-enabled" className="text-sm text-body cursor-pointer">
                        Ativar guardrails
                      </label>
                    </div>
                    {sw.guardrailsEnabled && (
                      <div className="grid grid-cols-2 gap-3 pl-7">
                        <div>
                          <label className="text-xs text-muted block mb-1">Redução mín. drawdown (%)</label>
                          <input type="number" min={0} max={50} step={1}
                            value={sw.guardrailMin ?? 10}
                            onChange={(e) => setSW({ guardrailMin: Number(e.target.value) || 10 })}
                            className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                        </div>
                        <div>
                          <label className="text-xs text-muted block mb-1">Aumento máx. ano bom (%)</label>
                          <input type="number" min={0} max={20} step={1}
                            value={sw.guardrailMax ?? 5}
                            onChange={(e) => setSW({ guardrailMax: Number(e.target.value) || 5 })}
                            className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
                        </div>
                      </div>
                    )}
                  </>
                )}

                <p className="text-xs text-muted">
                  O saque seguro aparece nos cards de projeção e no drill-down de cada ano.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
