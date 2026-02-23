import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import type { ProjectionResult } from '../types';
import { formatBRL, formatYAxis } from '../utils/format';
import { useTheme } from '../context/ThemeContext';

interface Props {
  projection: ProjectionResult;
  mcP5?: number[];
  mcP95?: number[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label, isDark }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className={`rounded-xl shadow-xl p-3 text-sm min-w-[200px] border ${
      isDark
        ? 'bg-ctp-surface0 border-ctp-surface1 text-ctp-text'
        : 'bg-white border-slate-200'
    }`}>
      <p className={`font-semibold mb-2 pb-1.5 border-b ${
        isDark ? 'text-ctp-text border-ctp-surface1' : 'text-slate-700 border-slate-100'
      }`}>
        {label === 0 ? 'Início' : `Ano ${label}`}
      </p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
            <span className={`text-xs ${isDark ? 'text-ctp-subtext0' : 'text-slate-500'}`}>{p.name}</span>
          </div>
          <span className={`font-semibold text-xs ${isDark ? 'text-ctp-text' : 'text-slate-800'}`}>
            {formatBRL(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function ProjectionChart({ projection, mcP5, mcP95 }: Props) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  const { rows } = projection;

  const axisColor = isDark ? '#8087A2' : '#94a3b8';
  const gridColor = isDark ? '#363A4F' : '#f1f5f9';
  const nominalColor = isDark ? '#A6DA95' : '#10b981';
  const realColor = isDark ? '#8AADF4' : '#60a5fa';
  const p5Color = isDark ? '#EED49F' : '#f59e0b';
  const p95Color = isDark ? '#EED49F' : '#f59e0b';

  if (rows.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-outline shadow-sm p-8 text-center">
        <p className="text-muted text-sm">Nenhuma projeção disponível</p>
      </div>
    );
  }

  const data = [
    { ano: 0, Nominal: rows[0].pIn, 'Real (ajustado)': rows[0].pIn },
    ...rows.map((row, idx) => ({
      ano: row.year,
      Nominal: Math.max(0, row.pOut),
      'Real (ajustado)': Math.max(0, row.pReal),
      ...(mcP5 ? { 'P5 (MC)': mcP5[idx] ?? 0 } : {}),
      ...(mcP95 ? { 'P95 (MC)': mcP95[idx] ?? 0 } : {}),
    })),
  ];

  return (
    <div className="bg-card rounded-2xl border border-outline shadow-sm p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-heading flex items-center gap-2">
          <svg className="w-4 h-4" style={{ color: nominalColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
          Evolução do Patrimônio
        </h3>
        <div className="flex items-center gap-4 text-xs text-muted">
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 rounded" style={{ backgroundColor: nominalColor }} />
            <span>Nominal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-4 h-0.5 rounded"
              style={{
                backgroundColor: realColor,
                backgroundImage: `repeating-linear-gradient(90deg, ${realColor} 0, ${realColor} 4px, transparent 4px, transparent 8px)`
              }}
            />
            <span>Real</span>
          </div>
          {mcP5 && (
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 rounded" style={{ backgroundColor: p5Color, opacity: 0.6 }} />
              <span>P5–P95 (MC)</span>
            </div>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="ano"
            tick={{ fontSize: 11, fill: axisColor }}
            tickLine={false}
            axisLine={false}
            label={{ value: 'Anos', position: 'insideBottom', offset: -15, style: { fontSize: 11, fill: axisColor } }}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fontSize: 11, fill: axisColor }}
            tickLine={false}
            axisLine={false}
            width={72}
          />
          <Tooltip
            content={<CustomTooltip isDark={isDark} />}
            cursor={{ stroke: isDark ? '#494D64' : '#e2e8f0', strokeWidth: 1 }}
          />
          <Legend wrapperStyle={{ display: 'none' }} />

          {mcP5 && (
            <Line
              type="monotone"
              dataKey="P5 (MC)"
              stroke={p5Color}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              dot={false}
              opacity={0.6}
            />
          )}
          {mcP95 && (
            <Line
              type="monotone"
              dataKey="P95 (MC)"
              stroke={p95Color}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              dot={false}
              opacity={0.6}
            />
          )}
          <Line
            type="monotone"
            dataKey="Nominal"
            stroke={nominalColor}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: nominalColor, strokeWidth: 2, stroke: isDark ? '#1E2030' : '#fff' }}
          />
          <Line
            type="monotone"
            dataKey="Real (ajustado)"
            stroke={realColor}
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            activeDot={{ r: 5, fill: realColor, strokeWidth: 2, stroke: isDark ? '#1E2030' : '#fff' }}
          />
          {projection.brokeYear && (
            <ReferenceLine
              x={projection.brokeYear}
              stroke={isDark ? '#ED8796' : '#f87171'}
              strokeDasharray="4 3"
              label={{ value: 'Quebra', position: 'top', style: { fontSize: 10, fill: isDark ? '#ED8796' : '#f87171' } }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
