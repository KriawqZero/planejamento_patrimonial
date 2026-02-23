/**
 * ProjectionsSection — Tabela de projeção + Monte Carlo.
 * Dois painéis lado a lado, ambos com scroll interno.
 */
import type { ScenarioInputs, ProjectionResult } from '../../types';
import Panel from '../layout/Panel';
import ProjectionTable from '../../components/ProjectionTable';
import ProjectionChart from '../../components/ProjectionChart';
import MonteCarloPanel from '../../components/MonteCarloPanel';

interface Props {
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
}

export default function ProjectionsSection({ inputs, projection, monthlySpend }: Props) {
  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      {/* Chart + Table (esquerda, 60%) */}
      <div className="flex flex-col gap-3" style={{ flex: '0 0 60%' }}>
        <Panel
          title="Gráfico de Evolução"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
          info="Patrimônio nominal e real ao longo dos anos. Adicione Monte Carlo para ver as bandas P5/P50/P95."
          expandable
          noPad
          className="shrink-0"
          maxH="260px"
        >
          <div className="p-3 h-60">
            <ProjectionChart projection={projection} />
          </div>
        </Panel>

        <Panel
          title="Tabela de Projeção"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          }
          info="Ano a ano: patrimônio, rendimento bruto, IR, taxa, rendimento líquido, gasto, patrimônio final, patrimônio real."
          noPad
          flex
          expandable
        >
          <div className="overflow-y-auto h-full">
            <ProjectionTable projection={projection} />
          </div>
        </Panel>
      </div>

      {/* Monte Carlo (direita, 40%) */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        <Panel
          title="Monte Carlo"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          info="Simulações estocásticas (até 1000). Correlação entre classes = 0 (MVP). P5/P50/P95 e probabilidade de sobrevivência do patrimônio."
          noPad
          flex
          expandable
        >
          <div className="p-3 h-full overflow-y-auto">
            <MonteCarloPanel inputs={inputs} monthlySpend={monthlySpend} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
