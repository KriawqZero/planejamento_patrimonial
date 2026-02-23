import { useState, useMemo } from 'react';
import type { ScenarioInputs, MonteCarloResult } from '../types';
import { runMonteCarlo } from '../engine/monteCarlo';
import { formatBRL, formatPct } from '../utils/format';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { formatYAxis } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  monthlySpend: number;
  onP5Change?: (p5: number[]) => void;
  onP95Change?: (p95: number[]) => void;
}

export default function MonteCarloPanel({ inputs, monthlySpend }: Props) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';

  const [expanded, setExpanded] = useState(false);
  const [volatilidade, setVolatilidade] = useState(
    inputs.monteCarlo?.volatilidade ?? 10
  );
  const [simulacoes, setSimulacoes] = useState(
    inputs.monteCarlo?.simulacoes ?? 500
  );
  const [horizonte, setHorizonte] = useState(
    inputs.monteCarlo?.horizonte ?? (inputs.horizonte ?? 20)
  );
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<MonteCarloResult | null>(null);

  const axisColor  = isDark ? '#8087A2' : '#94a3b8';
  const gridColor  = isDark ? '#363A4F' : '#f1f5f9';
  const p50Color   = isDark ? '#A6DA95' : '#10b981';
  const p5Color    = isDark ? '#EED49F' : '#f59e0b';
  const p95Color   = isDark ? '#8AADF4' : '#60a5fa';

  const runSimulation = () => {
    setRunning(true);
    // Usa setTimeout para não bloquear o render (roda no próximo tick)
    setTimeout(() => {
      const r = runMonteCarlo({
        P0: inputs.patrimonio,
        r: inputs.retornoAnual / 100,
        vol: volatilidade / 100,
        _i: inputs.inflacao / 100,
        t: inputs.imposto / 100,
        feeAnual: (inputs.taxConfig?.feeAnual ?? 0) / 100,
        monthlySpend,
        years: horizonte,
        simulacoes,
      });
      setResult(r);
      setRunning(false);
    }, 0);
  };

  const chartData = useMemo(() => {
    if (!result) return [];
    return result.p50.map((p50, i) => ({
      ano: i + 1,
      P50: Math.round(p50),
      P5: Math.round(result.p5[i] ?? 0),
      P95: Math.round(result.p95[i] ?? 0),
    }));
  }, [result]);

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">Monte Carlo</span>
          {result && (
            <span className="text-xs bg-brand/10 text-brand px-2 py-0.5 rounded-full">
              P(sobreviveu) = {formatPct(result.probManteve, 0)}
            </span>
          )}
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-faint space-y-4">
          <p className="text-xs text-muted mt-3">
            Simula N cenários com retorno estocástico (normal, Box-Muller). Correlação entre classes: 0 (MVP).
          </p>

          {/* Params */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Volatilidade (% a.a.)', value: volatilidade, set: setVolatilidade, min: 1, max: 50, step: 1 },
              { label: 'Simulações', value: simulacoes, set: setSimulacoes, min: 100, max: 1000, step: 100 },
              { label: 'Horizonte (anos)', value: horizonte, set: setHorizonte, min: 5, max: 50, step: 1 },
            ].map(({ label, value, set, min, max, step }) => (
              <div key={label}>
                <label className="text-xs text-muted block mb-1">{label}</label>
                <input
                  type="number" min={min} max={max} step={step}
                  value={value}
                  onChange={(e) => set(Number(e.target.value) || min)}
                  className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                />
              </div>
            ))}
          </div>

          <button
            onClick={runSimulation}
            disabled={running}
            className="w-full bg-brand text-brand-fg py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-hover transition-colors disabled:opacity-50"
          >
            {running ? 'Calculando...' : `Rodar ${simulacoes} simulações`}
          </button>

          {/* Results */}
          {result && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'P(sobreviveu)', value: formatPct(result.probManteve, 1), color: result.probManteve > 80 ? 'green' : result.probManteve > 50 ? 'yellow' : 'red' },
                  { label: 'P(drawdown >30%)', value: formatPct(result.probDrawdown, 1), color: result.probDrawdown < 20 ? 'green' : result.probDrawdown < 40 ? 'yellow' : 'red' },
                  { label: 'Patrimônio P50 (final)', value: formatBRL(result.p50[horizonte - 1] ?? 0), color: 'default' },
                  { label: 'Intervalo P5–P95 (final)', value: `${formatBRL(result.p5[horizonte - 1] ?? 0)} – ${formatBRL(result.p95[horizonte - 1] ?? 0)}`, color: 'blue' },
                ].map(({ label, value, color }) => (
                  <div key={label} className={`rounded-xl border p-3 ${
                    color === 'green' ? 'bg-emerald-50 border-emerald-200 dark:bg-ctp-green/10 dark:border-ctp-green/30' :
                    color === 'red'   ? 'bg-red-50 border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30' :
                    color === 'yellow'? 'bg-amber-50 border-amber-200 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30' :
                    color === 'blue'  ? 'bg-blue-50 border-blue-200 dark:bg-ctp-blue/10 dark:border-ctp-blue/30' :
                    'bg-card-alt border-faint'
                  }`}>
                    <p className="text-xs text-subtle uppercase tracking-wide mb-0.5">{label}</p>
                    <p className={`text-sm font-bold ${
                      color === 'green' ? 'text-emerald-700 dark:text-ctp-green' :
                      color === 'red'   ? 'text-red-700 dark:text-ctp-red' :
                      color === 'yellow'? 'text-amber-700 dark:text-ctp-yellow' :
                      color === 'blue'  ? 'text-blue-700 dark:text-ctp-blue' :
                      'text-heading'
                    }`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div>
                <p className="text-xs text-muted mb-2">
                  Bandas de percentis P5 / P50 / P95 ao longo do tempo
                </p>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 15 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="ano" tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false}
                      label={{ value: 'Anos', position: 'insideBottom', offset: -10, style: { fontSize: 10, fill: axisColor } }} />
                    <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} width={60} />
                    <Tooltip
                    formatter={(v: unknown) => formatBRL(v as number)}
                    labelFormatter={(l) => `Ano ${l}`}
                      contentStyle={{
                        background: isDark ? '#363A4F' : '#fff',
                        border: `1px solid ${isDark ? '#494D64' : '#e2e8f0'}`,
                        borderRadius: '12px',
                        fontSize: 11,
                        color: isDark ? '#CAD3F5' : '#334155',
                      }}
                    />
                    <Area type="monotone" dataKey="P95" stroke={p95Color} fill={p95Color} fillOpacity={0.08} strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
                    <Area type="monotone" dataKey="P50" stroke={p50Color} fill={p50Color} fillOpacity={0.1} strokeWidth={2.5} dot={false} />
                    <Area type="monotone" dataKey="P5"  stroke={p5Color}  fill={p5Color}  fillOpacity={0.08} strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
