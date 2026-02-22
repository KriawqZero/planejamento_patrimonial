import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { ProjectionResult } from '../types';
import { formatBRL, formatYAxis } from '../utils/format';

interface Props {
  projection: ProjectionResult;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-3 text-sm min-w-[200px]">
      <p className="font-semibold text-slate-700 mb-2 pb-1.5 border-b border-slate-100">
        {label === 0 ? 'Início' : `Ano ${label}`}
      </p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span className="text-slate-500 text-xs">{p.name}</span>
          </div>
          <span className="font-semibold text-slate-800 text-xs">{formatBRL(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function ProjectionChart({ projection }: Props) {
  const { rows } = projection;

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
        <p className="text-slate-400 text-sm">Nenhuma projeção disponível</p>
      </div>
    );
  }

  const data = [
    { ano: 0, Nominal: rows[0].pIn, Real: rows[0].pIn },
    ...rows.map((row) => ({
      ano: row.year,
      Nominal: Math.max(0, row.pOut),
      'Real (ajustado)': Math.max(0, row.pReal),
    })),
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
          Evolução do Patrimônio
        </h3>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-emerald-500 rounded" />
            <span>Nominal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-4 h-0.5 bg-blue-400 rounded"
              style={{ backgroundImage: 'repeating-linear-gradient(90deg, #60a5fa 0, #60a5fa 4px, transparent 4px, transparent 8px)' }}
            />
            <span>Real</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="ano"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            label={{ value: 'Anos', position: 'insideBottom', offset: -15, style: { fontSize: 11, fill: '#94a3b8' } }}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            width={72}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }} />
          <Legend wrapperStyle={{ display: 'none' }} />
          <Line
            type="monotone"
            dataKey="Nominal"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
          />
          <Line
            type="monotone"
            dataKey="Real (ajustado)"
            stroke="#60a5fa"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            activeDot={{ r: 5, fill: '#60a5fa', strokeWidth: 2, stroke: '#fff' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
