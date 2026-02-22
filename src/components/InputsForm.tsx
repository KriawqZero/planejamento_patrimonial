import { useState, useEffect } from 'react';
import type { ScenarioInputs } from '../types';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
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
  const [focused, setFocused] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    if (!focused) setRaw(value === 0 ? '' : value.toString());
  }, [value, focused]);

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold pointer-events-none">
          R$
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={
            focused
              ? raw
              : value === 0
              ? ''
              : value.toLocaleString('pt-BR')
          }
          onFocus={() => {
            setFocused(true);
            setRaw(value === 0 ? '' : value.toString());
          }}
          onBlur={() => {
            setFocused(false);
            const parsed = parseFloat(raw.replace(/\./g, '').replace(',', '.'));
            onChange(isNaN(parsed) ? 0 : Math.max(0, parsed));
          }}
          onChange={(e) => {
            const val = e.target.value.replace(/[^\d,]/g, '');
            setRaw(val);
            const parsed = parseFloat(val.replace(',', '.'));
            if (!isNaN(parsed)) onChange(Math.max(0, parsed));
          }}
          className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-shadow"
          placeholder="0"
        />
      </div>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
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
    emerald: 'accent-emerald-500',
    blue: 'accent-blue-500',
    red: 'accent-red-400',
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-slate-700">{label}</label>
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
            className="w-16 text-right border border-slate-200 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="text-xs text-slate-500 w-12 shrink-0">{suffix}</span>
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
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

export default function InputsForm({ inputs, onChange }: Props) {
  const set = <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) =>
    onChange({ ...inputs, [key]: value });

  const rLiq = inputs.retornoAnual * (1 - inputs.imposto / 100);
  const acimaInflacao = rLiq > inputs.inflacao;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                ? 'bg-emerald-100 text-emerald-700 font-semibold'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
            }`}
          >
            Isento (0%)
          </button>
        </div>

        <div
          className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${
            acimaInflacao
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              acimaInflacao ? 'bg-emerald-100' : 'bg-red-100'
            }`}
          >
            {acimaInflacao ? (
              <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
          <div>
            <p className={`text-xs font-semibold ${acimaInflacao ? 'text-emerald-700' : 'text-red-700'}`}>
              {acimaInflacao ? 'Acima da inflação' : 'Abaixo da inflação'}
            </p>
            <p className="text-xs text-slate-500">
              Retorno líquido: {rLiq.toFixed(2).replace('.', ',')}% vs Inflação: {inputs.inflacao.toFixed(2).replace('.', ',')}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
