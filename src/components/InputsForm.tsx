import { useState } from 'react';
import type { PortfolioComputedResult, ScenarioInputs } from '../types';
import { formatPct } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
  portfolioResult?: PortfolioComputedResult;
}

function CurrencyField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  const [raw, setRaw] = useState<string | null>(null);
  const focused = raw !== null;

  return (
    <div>
      <label className="block text-sm font-medium text-body mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm font-semibold pointer-events-none">
          R$
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={focused ? raw! : value === 0 ? '' : value.toLocaleString('pt-BR')}
          onFocus={() => setRaw(value === 0 ? '' : value.toString())}
          onBlur={() => {
            if (raw !== null) {
              const parsed = parseFloat(raw.replace(/\./g, '').replace(',', '.'));
              onChange(isNaN(parsed) ? 0 : Math.max(0, parsed));
            }
            setRaw(null);
          }}
          onChange={(e) => {
            const val = e.target.value.replace(/[^\d,]/g, '');
            setRaw(val);
            const parsed = parseFloat(val.replace(',', '.'));
            if (!isNaN(parsed)) onChange(Math.max(0, parsed));
          }}
          className="w-full pl-9 pr-3 py-2.5 border border-outline rounded-xl text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring focus:border-transparent transition-shadow"
          placeholder="0"
        />
      </div>
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}

function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
  hint,
  color = 'emerald',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  suffix: string;
  hint?: string;
  color?: 'emerald' | 'blue' | 'red';
}) {
  const trackColors = {
    emerald: 'accent-emerald-500 dark:accent-ctp-green',
    blue:    'accent-blue-500 dark:accent-ctp-blue',
    red:     'accent-red-400 dark:accent-ctp-red',
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-body">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v)) onChange(Math.max(0, v));
            }}
            className="w-16 text-right border border-outline rounded-lg px-2 py-1 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
          />
          <span className="text-xs text-subtle w-12 shrink-0">{suffix}</span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full h-2 rounded-lg cursor-pointer ${trackColors[color]}`}
      />
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}

export default function InputsForm({ inputs, onChange, portfolioResult }: Props) {
  const set = <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) =>
    onChange({ ...inputs, [key]: value });

  const portfolioActive = Boolean(inputs.portfolio);
  const feeAnual = inputs.taxConfig?.feeAnual ?? 0;

  // Quando portfolio ativo, usa valores calculados; senão, usa manuais
  const effectiveReturnGross = portfolioActive
    ? (portfolioResult?.portfolioReturnGrossAnnual ?? 0) * 100
    : inputs.retornoAnual;
  const effectiveTaxRate = portfolioActive
    ? (portfolioResult?.effectiveTaxRate ?? 0) * 100
    : inputs.imposto;
  const effectiveFee = portfolioActive
    ? (portfolioResult?.effectiveFeeRate ?? 0) * 100
    : feeAnual;

  const rLiq = effectiveReturnGross * (1 - effectiveTaxRate / 100);
  const rLiqNet = rLiq - effectiveFee;
  const acimaInflacao = rLiqNet > inputs.inflacao;

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <div className="px-5 py-4 border-b border-faint">
        <h2 className="font-semibold text-heading text-sm uppercase tracking-wider flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Parâmetros
        </h2>
      </div>

      <div className="px-5 py-4 space-y-5">
        <CurrencyField
          label="Patrimônio Inicial"
          value={inputs.patrimonio}
          onChange={(v) => set('patrimonio', v)}
          hint="Valor total atual investido"
        />

        {portfolioActive ? (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-body">Retorno Anual da Carteira</label>
              <span className="text-xs bg-brand/10 text-brand px-2 py-0.5 rounded-full font-semibold">
                {formatPct(effectiveReturnGross, 2)} a.a.
              </span>
            </div>
            <div className="rounded-xl border border-brand/20 bg-brand/5 px-3 py-2.5 text-xs text-subtle">
              Calculado automaticamente pela alocação por classe.
              {portfolioResult && (
                <span className="block mt-0.5 text-body font-medium">
                  Bruto: {formatPct(portfolioResult.portfolioReturnGrossAnnual * 100, 2)} ·
                  Líq.: {formatPct(portfolioResult.portfolioReturnNetAnnual * 100, 2)}
                  {' '}(IR ef. {formatPct(portfolioResult.effectiveTaxRate * 100, 1)})
                </span>
              )}
            </div>
          </div>
        ) : (
          <SliderField
            label="Retorno Anual da Carteira"
            value={inputs.retornoAnual}
            onChange={(v) => set('retornoAnual', v)}
            min={0}
            max={30}
            step={0.1}
            suffix="% a.a."
            hint="Taxa nominal bruta esperada"
            color="emerald"
          />
        )}

        <SliderField
          label="Inflação Anual"
          value={inputs.inflacao}
          onChange={(v) => set('inflacao', v)}
          min={0}
          max={20}
          step={0.1}
          suffix="% a.a."
          hint="IPCA ou inflação pessoal estimada"
          color="blue"
        />

        <div className="space-y-2">
          {portfolioActive ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-body">Imposto sobre Rendimento</label>
                <span className="text-xs bg-red-100 text-red-600 dark:bg-ctp-red/20 dark:text-ctp-red px-2 py-0.5 rounded-full font-semibold">
                  {formatPct(effectiveTaxRate, 1)} ef.
                </span>
              </div>
              <div className="rounded-xl border border-faint bg-card-alt px-3 py-2 text-xs text-subtle">
                Alíquota efetiva calculada por classe (veja em Alocação).
                Imposto manual mantido como fallback se alocação for desativada.
              </div>
            </div>
          ) : (
            <>
              <SliderField
                label="Imposto sobre Rendimento"
                value={inputs.imposto}
                onChange={(v) => set('imposto', v)}
                min={0}
                max={30}
                step={0.5}
                suffix="%"
                hint="IR sobre ganhos (ex: 15% renda variável)"
                color="red"
              />
              <button
                onClick={() => set('imposto', 0)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${
                  inputs.imposto === 0
                    ? 'bg-emerald-100 text-emerald-700 font-semibold dark:bg-ctp-green/20 dark:text-ctp-green'
                    : 'text-muted hover:bg-card-alt hover:text-body'
                }`}
              >
                Isento (0%)
              </button>
            </>
          )}
        </div>

        {/* Taxa de adm/custódia */}
        <SliderField
          label="Taxa adm/custódia"
          value={feeAnual}
          onChange={(v) => {
            const taxConfig = { ...(inputs.taxConfig ?? { rendimento: inputs.imposto, ganhoCapital: 15, spreadCambio: 2 }), feeAnual: v };
            set('taxConfig', taxConfig);
          }}
          min={0}
          max={3}
          step={0.1}
          suffix="% a.a."
          hint="Fee anual de adm (ETFs, fundos, custódia)"
          color="red"
        />

        {/* Horizonte */}
        <SliderField
          label="Horizonte de projeção"
          value={inputs.horizonte ?? 20}
          onChange={(v) => set('horizonte', Math.round(v))}
          min={5}
          max={50}
          step={1}
          suffix="anos"
          hint="Número de anos para simular"
          color="blue"
        />

        {/* Indicator */}
        <div
          className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${
            acimaInflacao
              ? 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30'
              : 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              acimaInflacao
                ? 'bg-emerald-100 dark:bg-ctp-green/20'
                : 'bg-red-100 dark:bg-ctp-red/20'
            }`}
          >
            {acimaInflacao ? (
              <svg className="w-4 h-4 text-emerald-600 dark:text-ctp-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-red-500 dark:text-ctp-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
          <div>
            <p className={`text-xs font-semibold ${acimaInflacao ? 'text-emerald-700 dark:text-ctp-green' : 'text-red-700 dark:text-ctp-red'}`}>
              {acimaInflacao ? 'Acima da inflação' : 'Abaixo da inflação'}
            </p>
            <p className="text-xs text-subtle">
              Líq. (após IR+fee): {rLiqNet.toFixed(2).replace('.', ',')}%
              {portfolioActive && ' (ef. por classe)'}
              {' '}vs Inflação: {inputs.inflacao.toFixed(2).replace('.', ',')}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
