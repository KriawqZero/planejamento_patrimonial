import { useEffect } from 'react';
import type { YearRow, ScenarioInputs } from '../types';
import { formatBRL, formatPct } from '../utils/format';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  row: YearRow;
  inputs: ScenarioInputs;
}

type Tab = 'resumo' | 'detalhado' | 'auditoria';

import { useState } from 'react';

function Badge({ label, value, color = 'default' }: {
  label: string;
  value: string;
  color?: 'default' | 'green' | 'red' | 'blue' | 'yellow';
}) {
  const styles = {
    default: 'bg-faint text-body border-outline',
    green:   'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-ctp-green/10 dark:text-ctp-green dark:border-ctp-green/30',
    red:     'bg-red-50 text-red-700 border-red-200 dark:bg-ctp-red/10 dark:text-ctp-red dark:border-ctp-red/30',
    blue:    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-ctp-blue/10 dark:text-ctp-blue dark:border-ctp-blue/30',
    yellow:  'bg-amber-50 text-amber-700 border-amber-200 dark:bg-ctp-yellow/10 dark:text-ctp-yellow dark:border-ctp-yellow/30',
  }[color];

  return (
    <div className={`rounded-xl border p-3 ${styles}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-0.5">{label}</p>
      <p className="text-sm font-bold">{value}</p>
    </div>
  );
}

export default function CardDrawer({ open, onClose, title, row, inputs }: Props) {
  const [tab, setTab] = useState<Tab>('resumo');

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  const feeRate = inputs.taxConfig?.feeAnual ?? 0;
  const rLiqRate = (inputs.retornoAnual / 100) * (1 - inputs.imposto / 100) - feeRate / 100;
  const reinvest = row.rLiq - row.gasto;
  const pctIR = row.rBruto > 0 ? (row.ir / row.rBruto) * 100 : 0;
  const pctFee = row.pIn > 0 ? (row.fee / row.pIn) * 100 : 0;
  const pctGasto = row.rLiq > 0 ? (row.gasto / row.rLiq) * 100 : 0;
  const inflacao = inputs.inflacao / 100;
  const inflacaoAcum = Math.pow(1 + inflacao, row.year) - 1;

  const auditLog = row.auditLog ?? [];

  const tabs: { key: Tab; label: string }[] = [
    { key: 'resumo',    label: 'Resumo' },
    { key: 'detalhado', label: 'Detalhado' },
    { key: 'auditoria', label: 'Auditoria' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 dark:bg-black/60 z-40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-card border-l border-outline shadow-2xl z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-faint">
          <div>
            <p className="text-xs text-muted uppercase tracking-wide font-semibold">Drill-down</p>
            <h2 className="text-lg font-bold text-heading">{title} — Ano {row.year}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-muted hover:text-heading hover:bg-card-alt rounded-xl transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-faint px-6">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors -mb-px ${
                tab === t.key
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-body'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* ── Resumo ── */}
          {tab === 'resumo' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Badge label="Patrimônio Inicial" value={formatBRL(row.pIn)} />
                <Badge label="Patrimônio Final"   value={formatBRL(row.pOut)} color={row.pOut >= row.pIn ? 'green' : 'red'} />
                <Badge label="Patrimônio Real"    value={formatBRL(row.pReal)} color="blue" />
                <Badge label="Reinvestimento"     value={formatBRL(reinvest)}   color={reinvest >= 0 ? 'green' : 'red'} />
              </div>

              <div className="rounded-xl bg-card-alt border border-faint p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Premissas do ano</p>
                <div className="space-y-2 text-sm">
                  {[
                    { label: 'Retorno nominal',    value: formatPct(inputs.retornoAnual) + ' a.a.' },
                    { label: 'Alíquota IR',        value: formatPct(inputs.imposto) },
                    { label: 'Taxa adm/custódia',  value: formatPct(feeRate) + ' a.a.' },
                    { label: 'Retorno líq. efetivo', value: formatPct(rLiqRate * 100) + ' a.a.' },
                    { label: 'Inflação',           value: formatPct(inputs.inflacao) + ' a.a.' },
                    { label: 'Inflação acumulada', value: formatPct(inflacaoAcum * 100) },
                    { label: 'Gasto anual',        value: formatBRL(row.gasto) },
                    ...(inputs.safeWithdrawal && row.safeWithdrawal !== undefined
                      ? [{ label: 'Saque seguro estimado', value: formatBRL(row.safeWithdrawal) }]
                      : []),
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center">
                      <span className="text-muted">{label}</span>
                      <span className="font-medium text-heading tabular-nums">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── Detalhado ── */}
          {tab === 'detalhado' && (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Breakdown do ano</p>
              <div className="space-y-2">
                {[
                  { label: 'Rendimento bruto',      value: row.rBruto,       sign: '+', color: 'text-emerald-600 dark:text-ctp-green' },
                  { label: `Imposto (${formatPct(pctIR, 0)})`, value: -row.ir,       sign: '-', color: 'text-red-500 dark:text-ctp-red' },
                  { label: `Taxa adm (${formatPct(pctFee, 2)})`,  value: -row.fee,     sign: '-', color: 'text-muted' },
                  { label: 'Rendimento líquido',    value: row.rLiq,         sign: '=', color: 'text-blue-600 dark:text-ctp-blue font-bold' },
                  { label: `Gasto (${formatPct(pctGasto, 0)} do rend. líq.)`, value: -row.gasto, sign: '-', color: 'text-red-500 dark:text-ctp-peach' },
                  ...(row.assetOpex > 0 ? [{ label: 'OPEX ativos', value: -row.assetOpex, sign: '-', color: 'text-muted' }] : []),
                  { label: 'Reinvestimento / corrosão', value: reinvest, sign: '=', color: reinvest >= 0 ? 'text-emerald-600 dark:text-ctp-green font-bold' : 'text-red-600 dark:text-ctp-red font-bold' },
                ].map(({ label, value, sign, color }) => (
                  <div key={label} className={`flex items-center justify-between py-1.5 border-b border-faint/50 ${sign === '=' ? 'pt-2' : ''}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-4 text-center text-xs font-mono ${
                        sign === '+' ? 'text-emerald-500' : sign === '-' ? 'text-red-400' : 'text-muted'
                      }`}>
                        {sign}
                      </span>
                      <span className="text-sm text-body">{label}</span>
                    </div>
                    <span className={`text-sm tabular-nums ${color}`}>
                      {formatBRL(Math.abs(value))}
                    </span>
                  </div>
                ))}
              </div>

              {/* Série mensal estimada */}
              <div className="rounded-xl bg-card-alt border border-faint p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-subtle mb-3">Renda mensal estimada (ano {row.year})</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted text-xs">Rend. bruto/mês</p>
                    <p className="font-bold text-heading">{formatBRL(row.rBruto / 12)}</p>
                  </div>
                  <div>
                    <p className="text-muted text-xs">Rend. líq./mês</p>
                    <p className="font-bold text-blue-600 dark:text-ctp-blue">{formatBRL(row.rLiq / 12)}</p>
                  </div>
                  <div>
                    <p className="text-muted text-xs">Rend. real/mês</p>
                    <p className="font-bold text-emerald-600 dark:text-ctp-green">{formatBRL((row.rLiq / Math.pow(1 + inflacao, row.year)) / 12)}</p>
                  </div>
                  {row.safeWithdrawal !== undefined && (
                    <div>
                      <p className="text-muted text-xs">Saque seguro/mês</p>
                      <p className="font-bold text-amber-600 dark:text-ctp-yellow">{formatBRL(row.safeWithdrawal / 12)}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ── Auditoria ── */}
          {tab === 'auditoria' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm font-semibold text-heading">Log de cálculo — Ano {row.year}</p>
              </div>

              {auditLog.length === 0 ? (
                <div className="rounded-xl bg-card-alt border border-faint p-4 text-center">
                  <p className="text-sm text-muted">Auditoria não disponível.</p>
                  <p className="text-xs text-subtle mt-1">O drill-down detalhado usa dados do card ao clicar. Para log completo, o cálculo foi executado abaixo.</p>

                  {/* Reconstruir log manualmente */}
                  <div className="mt-4 text-left space-y-2">
                    {[
                      { label: 'Inputs', items: [
                        { l: 'P0 (patrimônio)', v: formatBRL(row.pIn) },
                        { l: 'r (retorno nominal)', v: formatPct(inputs.retornoAnual) },
                        { l: 't (alíquota IR)', v: formatPct(inputs.imposto) },
                        { l: 'Fee anual', v: formatPct(feeRate) },
                        { l: 'G (gasto anual)', v: formatBRL(row.gasto) },
                      ]},
                      { label: 'Cálculo', items: [
                        { l: 'rBruto = P0 × r', v: formatBRL(row.rBruto) },
                        { l: 'IR = rBruto × t', v: formatBRL(row.ir) },
                        { l: 'Fee = P0 × feeAnual', v: formatBRL(row.fee) },
                        { l: 'rLiq = rBruto − IR − Fee', v: formatBRL(row.rLiq) },
                        { l: 'pOut = P0 + rLiq − G', v: formatBRL(row.pOut) },
                        { l: `pReal = pOut / (1+i)^${row.year}`, v: formatBRL(row.pReal) },
                      ]},
                    ].map(({ label, items }) => (
                      <div key={label} className="bg-card rounded-xl border border-faint p-3">
                        <p className="text-xs font-bold text-subtle uppercase mb-2">{label}</p>
                        {items.map(({ l, v }) => (
                          <div key={l} className="flex justify-between text-xs py-0.5">
                            <span className="text-muted font-mono">{l}</span>
                            <span className="text-heading font-mono tabular-nums">{v}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-1 font-mono text-xs">
                  {auditLog.map((entry, i) => (
                    <div key={i} className="flex items-start justify-between py-1 border-b border-faint/30">
                      <div className="flex-1">
                        <span className="text-body">{entry.label}</span>
                        {entry.input && <span className="ml-1 text-subtle">({entry.input})</span>}
                      </div>
                      <span className="text-heading tabular-nums ml-4">{entry.output}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-faint flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-brand text-brand-fg rounded-xl text-sm font-medium hover:bg-brand-hover transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </>
  );
}
