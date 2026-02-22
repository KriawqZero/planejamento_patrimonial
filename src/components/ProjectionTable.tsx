import { useState } from 'react';
import type { ProjectionResult } from '../types';
import { formatBRL } from '../utils/format';

interface Props {
  projection: ProjectionResult;
}

const COL_HEADERS = [
  { key: 'year', label: 'Ano', align: 'left' },
  { key: 'pIn', label: 'Pat. Inicial', align: 'right' },
  { key: 'rBruto', label: 'Rend. Bruto', align: 'right' },
  { key: 'ir', label: 'IR', align: 'right' },
  { key: 'rLiq', label: 'Rend. Líq.', align: 'right' },
  { key: 'gasto', label: 'Gasto', align: 'right' },
  { key: 'pOut', label: 'Pat. Final', align: 'right' },
  { key: 'pReal', label: 'Pat. Real', align: 'right' },
] as const;

export default function ProjectionTable({ projection }: Props) {
  const [showAll, setShowAll] = useState(false);
  const { rows, brokeYear } = projection;

  const displayRows = showAll ? rows : rows.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
          </svg>
          Tabela Ano a Ano
        </h3>
        {rows.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 transition-colors"
          >
            {showAll ? (
              <>
                Recolher
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </>
            ) : (
              <>
                Ver todos ({rows.length} anos)
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </>
            )}
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {COL_HEADERS.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row, idx) => {
              const isBroke = brokeYear === row.year;
              const isAlternate = idx % 2 === 1;
              return (
                <tr
                  key={row.year}
                  className={`border-b border-slate-50 transition-colors ${
                    isBroke
                      ? 'bg-red-50 hover:bg-red-100'
                      : isAlternate
                      ? 'bg-slate-50/50 hover:bg-slate-50'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold ${
                        isBroke
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.year}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 tabular-nums">
                    {formatBRL(row.pIn)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-emerald-600 font-medium tabular-nums">
                    {formatBRL(row.rBruto)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-red-400 tabular-nums">
                    {formatBRL(row.ir)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold tabular-nums">
                    {formatBRL(row.rLiq)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-red-500 tabular-nums">
                    {formatBRL(row.gasto)}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-bold tabular-nums ${
                      isBroke ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {isBroke ? (
                      <span className="inline-flex items-center gap-1 text-red-600">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        Quebra
                      </span>
                    ) : (
                      formatBRL(row.pOut)
                    )}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right tabular-nums ${
                      isBroke ? 'text-red-400' : 'text-blue-500'
                    }`}
                  >
                    {isBroke ? '—' : formatBRL(row.pReal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!showAll && rows.length > 5 && (
        <div className="px-5 py-3 text-center bg-slate-50 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            Exibindo 5 de {rows.length} anos
            {brokeYear && ` · Quebra no ano ${brokeYear}`}
          </p>
        </div>
      )}
    </div>
  );
}
