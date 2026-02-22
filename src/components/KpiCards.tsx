import type { ProjectionResult, ScenarioInputs } from '../types';
import { formatBRL, formatPct } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
}

interface CardProps {
  title: string;
  value: string;
  subtitle?: string;
  variant?: 'default' | 'green' | 'red' | 'yellow' | 'blue';
}

function Card({ title, value, subtitle, variant = 'default' }: CardProps) {
  const styles = {
    default: 'bg-white border-slate-200 text-slate-900',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    red: 'bg-red-50 border-red-200 text-red-800',
    yellow: 'bg-amber-50 border-amber-200 text-amber-800',
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
  };
  const subtitleColors = {
    default: 'text-slate-400',
    green: 'text-emerald-500',
    red: 'text-red-400',
    yellow: 'text-amber-500',
    blue: 'text-blue-400',
  };

  return (
    <div className={`rounded-xl border shadow-sm p-4 ${styles[variant]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">{title}</p>
      <p className={`text-xl font-bold leading-tight ${styles[variant].split(' ')[2]}`}>{value}</p>
      {subtitle && (
        <p className={`text-xs mt-1 ${subtitleColors[variant]}`}>{subtitle}</p>
      )}
    </div>
  );
}

function StatusCard({
  title,
  ok,
  okLabel,
  failLabel,
  detail,
}: {
  title: string;
  ok: boolean;
  okLabel: string;
  failLabel: string;
  detail: string;
}) {
  return (
    <div
      className={`rounded-xl border shadow-sm p-4 ${
        ok ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">{title}</p>
      <div className="flex items-center gap-1.5">
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
            ok ? 'bg-emerald-200' : 'bg-red-200'
          }`}
        >
          {ok ? (
            <svg className="w-3 h-3 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-3 h-3 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </span>
        <p className={`text-sm font-bold ${ok ? 'text-emerald-800' : 'text-red-800'}`}>
          {ok ? okLabel : failLabel}
        </p>
      </div>
      <p className="text-xs text-slate-400 mt-1">{detail}</p>
    </div>
  );
}

function ClassificationCard({
  title,
  label,
  variant,
  detail,
}: {
  title: string;
  label: string;
  variant: 'green' | 'yellow' | 'red';
  detail: string;
}) {
  const styles = {
    green: 'bg-emerald-50 border-emerald-200',
    yellow: 'bg-amber-50 border-amber-200',
    red: 'bg-red-50 border-red-200',
  };
  const textStyles = {
    green: 'text-emerald-800',
    yellow: 'text-amber-800',
    red: 'text-red-800',
  };
  const dotStyles = {
    green: 'bg-emerald-400',
    yellow: 'bg-amber-400',
    red: 'bg-red-400',
  };
  return (
    <div className={`rounded-xl border shadow-sm p-4 ${styles[variant]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">{title}</p>
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotStyles[variant]}`} />
        <p className={`text-sm font-bold ${textStyles[variant]}`}>{label}</p>
      </div>
      <p className="text-xs text-slate-400 mt-1">{detail}</p>
    </div>
  );
}

export default function KpiCards({ inputs, projection, monthlySpend }: Props) {
  const { rows, brokeYear } = projection;
  const G = monthlySpend * 12;
  const rLiqRate = (inputs.retornoAnual / 100) * (1 - inputs.imposto / 100);
  const rBrutoAnual1 = inputs.patrimonio * (inputs.retornoAnual / 100);
  const rLiqAnual1 = inputs.patrimonio * rLiqRate;
  const reinvest1 = rLiqAnual1 - G;

  const withdrawRate = inputs.patrimonio > 0 ? (G / inputs.patrimonio) * 100 : 0;
  const pctIncomeSpent = rLiqAnual1 > 0 ? (G / rLiqAnual1) * 100 : Infinity;

  const acimaInflacao = rLiqRate > inputs.inflacao / 100;
  const gastaMaisQueRende = G > rLiqAnual1;

  const withdrawClassification =
    withdrawRate < 3
      ? { label: 'Conservador', variant: 'green' as const }
      : withdrawRate <= 5
      ? { label: 'Moderado', variant: 'yellow' as const }
      : { label: 'Agressivo', variant: 'red' as const };

  const incomeClassification =
    pctIncomeSpent === Infinity || pctIncomeSpent > 100
      ? { label: 'Perigoso (>100%)', variant: 'red' as const }
      : pctIncomeSpent > 80
      ? { label: 'Perigoso (>80%)', variant: 'red' as const }
      : pctIncomeSpent > 50
      ? { label: 'Atenção (50–80%)', variant: 'yellow' as const }
      : { label: 'Saudável (<50%)', variant: 'green' as const };

  const HORIZONS = [1, 5, 10, 20];

  const getAtYear = (year: number) => {
    if (brokeYear !== null && year >= brokeYear) return null;
    return rows.find((r) => r.year === year) ?? null;
  };

  return (
    <div className="space-y-5">
      {/* Status row */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Indicadores
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatusCard
            title="Acima da Inflação"
            ok={acimaInflacao}
            okLabel="Sim"
            failLabel="Não"
            detail={`${formatPct(rLiqRate * 100)} líq. vs ${formatPct(inputs.inflacao)} inf.`}
          />
          <StatusCard
            title="Gasto vs Rendimento"
            ok={!gastaMaisQueRende}
            okLabel="Dentro do limite"
            failLabel="Acima do rendimento"
            detail={
              pctIncomeSpent === Infinity
                ? 'Rendimento líquido zero'
                : `${formatPct(pctIncomeSpent, 0)} do rend. líq.`
            }
          />
          <ClassificationCard
            title="Retirada do Patrimônio"
            label={withdrawClassification.label}
            variant={withdrawClassification.variant}
            detail={`${formatPct(withdrawRate, 1)} a.a. (${withdrawRate < 3 ? '<3%' : withdrawRate <= 5 ? '3–5%' : '>5%'})`}
          />
          <ClassificationCard
            title="Consumo do Rendimento"
            label={incomeClassification.label}
            variant={incomeClassification.variant}
            detail={pctIncomeSpent === Infinity ? '>100% do rendimento' : `${formatPct(pctIncomeSpent, 0)} do rend. líq.`}
          />
        </div>
      </div>

      {/* Ano 1 details */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Ano 1 — Detalhes
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card
            title="Rendimento Bruto"
            value={formatBRL(rBrutoAnual1)}
            subtitle={`${formatPct(inputs.retornoAnual)} a.a.`}
          />
          <Card
            title="Rendimento Líquido"
            value={formatBRL(rLiqAnual1)}
            subtitle={`${formatPct(rLiqRate * 100)} a.a. (após IR)`}
            variant="blue"
          />
          <Card
            title="Gasto Anual"
            value={formatBRL(G)}
            subtitle={`${formatBRL(monthlySpend)}/mês`}
          />
          <Card
            title="Reinvestimento"
            value={formatBRL(reinvest1)}
            subtitle={reinvest1 >= 0 ? 'Patrimônio crescendo ↑' : 'Patrimônio encolhendo ↓'}
            variant={reinvest1 >= 0 ? 'green' : 'red'}
          />
        </div>
      </div>

      {/* Horizons */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Projeção do Patrimônio
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {HORIZONS.map((year) => {
            const data = getAtYear(year);
            const broken = brokeYear !== null && year >= brokeYear;
            return (
              <div
                key={year}
                className={`rounded-xl border shadow-sm p-4 ${
                  broken ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  {year === 1 ? '1 ano' : `${year} anos`}
                </p>
                {broken ? (
                  <div>
                    <p className="text-sm font-bold text-red-600">Quebra no ano {brokeYear}</p>
                    <p className="text-xs text-red-400 mt-0.5">Patrimônio esgotado</p>
                  </div>
                ) : !data ? (
                  <p className="text-sm text-slate-400">—</p>
                ) : (
                  <>
                    <p className="text-xl font-bold text-slate-900 leading-tight">
                      {formatBRL(data.pOut)}
                    </p>
                    <p className="text-xs text-blue-500 mt-1">
                      Real: {formatBRL(data.pReal)}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
