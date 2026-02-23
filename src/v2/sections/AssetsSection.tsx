import type { ScenarioInputs, ProjectionResult } from '../../types';
import { formatBRL } from '../../utils/format';
import Panel from '../layout/Panel';
import AssetsPanel from '../../components/AssetsPanel';

interface Props {
  inputs: ScenarioInputs;
  onInputsChange: (inputs: ScenarioInputs) => void;
  projection: ProjectionResult;
  monthlySpend: number;
}

export default function AssetsSection({ inputs, onInputsChange, projection, monthlySpend }: Props) {
  // Custo fixo anual total dos ativos (OPEX do ano 1)
  const opexTotal = projection.rows[0]?.assetOpex ?? 0;
  const rLiqMensal = (projection.monthlyIncome?.liquidaMensal ?? 0);

  // Runway: quantos meses consegue sustentar com renda líquida caindo para 0
  const runwayMeses = rLiqMensal > 0
    ? Math.floor(inputs.patrimonio / (monthlySpend + opexTotal / 12))
    : 0;

  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      {/* Config de ativos */}
      <div className="w-96 shrink-0 overflow-y-auto">
        <Panel
          title="Ativos (CAPEX/OPEX)"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
          info="Imóveis, veículos e outros ativos com custo de aquisição (CAPEX) e custo anual (OPEX). O OPEX é descontado anualmente da projeção."
          noPad
        >
          <div className="p-2">
            <AssetsPanel inputs={inputs} onChange={onInputsChange} />
          </div>
        </Panel>
      </div>

      {/* KPIs de custo fixo */}
      <div className="flex-1 min-w-0 flex flex-col gap-3 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          <Panel
            title="OPEX Anual Total"
            icon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            info="Soma do OPEX de todos os ativos ativos no primeiro ano. Deduzido na projeção."
          >
            <p className="text-2xl font-bold tabular-nums text-heading">{formatBRL(opexTotal)}</p>
            <p className="text-xs text-muted mt-1">{formatBRL(opexTotal / 12)}/mês</p>
            <p className="text-xs text-subtle mt-2">
              {(inputs.assets?.length ?? 0)} ativo(s) cadastrado(s)
            </p>
          </Panel>

          <Panel
            title="Runway"
            icon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            info="Meses que o patrimônio sustenta os gastos se a renda cair a zero. Cálculo: patrimônio ÷ (gasto mensal + OPEX mensal)."
          >
            <p className={`text-2xl font-bold tabular-nums ${runwayMeses < 24 ? 'text-red-600 dark:text-ctp-red' : runwayMeses < 60 ? 'text-amber-600 dark:text-ctp-yellow' : 'text-emerald-600 dark:text-ctp-green'}`}>
              {runwayMeses} meses
            </p>
            <p className="text-xs text-muted mt-1">≈ {(runwayMeses / 12).toFixed(1)} anos</p>
            <p className="text-xs text-subtle mt-2">
              Gasto total: {formatBRL(monthlySpend + opexTotal / 12)}/mês
            </p>
          </Panel>
        </div>

        {/* CAPEX total */}
        {(inputs.assets?.length ?? 0) > 0 && (
          <Panel
            title="Resumo de Ativos"
            info="Visão consolidada de CAPEX e OPEX de todos os ativos."
            noPad
          >
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-card-alt">
                    <th className="text-left px-3 py-2 text-subtle font-semibold">Ativo</th>
                    <th className="text-right px-3 py-2 text-subtle font-semibold">CAPEX</th>
                    <th className="text-right px-3 py-2 text-subtle font-semibold">OPEX/ano</th>
                    <th className="text-right px-3 py-2 text-subtle font-semibold">OPEX/mês</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-faint">
                  {inputs.assets!.map((a) => (
                    <tr key={a.id} className="hover:bg-card-alt/50">
                      <td className="px-3 py-2 font-medium text-body">{a.name}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-body">{formatBRL(a.capex)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-red-500 dark:text-ctp-red">{formatBRL(a.opexAnual)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-muted">{formatBRL(a.opexAnual / 12)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-outline bg-card-alt font-bold">
                    <td className="px-3 py-2 text-heading">Total</td>
                    <td className="px-3 py-2 text-right tabular-nums text-heading">
                      {formatBRL(inputs.assets!.reduce((s, a) => s + a.capex, 0))}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-red-500 dark:text-ctp-red">
                      {formatBRL(opexTotal)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">
                      {formatBRL(opexTotal / 12)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
