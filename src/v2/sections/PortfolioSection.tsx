/**
 * PortfolioSection — Carteira e Alocação por classes.
 */
import type { ScenarioInputs, PortfolioComputedResult } from '../../types';
import Panel from '../layout/Panel';
import PortfolioPanel from '../../components/PortfolioPanel';
import AllocationBreakdown from '../../components/AllocationBreakdown';

interface Props {
  inputs: ScenarioInputs;
  onInputsChange: (inputs: ScenarioInputs) => void;
  portfolioResult?: PortfolioComputedResult;
}

export default function PortfolioSection({ inputs, onInputsChange, portfolioResult }: Props) {
  const portfolioActive = Boolean(inputs.portfolio && portfolioResult);

  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      {/* Config */}
      <div className="w-96 shrink-0 overflow-y-auto">
        <Panel
          title="Configuração da Alocação"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          }
          info="Define a alocação por classe de ativo. Quando ativa, substitui retorno manual e IR global pelos valores calculados por classe."
          noPad
        >
          <div className="p-1">
            <PortfolioPanel inputs={inputs} onChange={onInputsChange} />
          </div>
        </Panel>
      </div>

      {/* Detalhamento */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {portfolioActive && portfolioResult ? (
          <Panel
            title="Detalhamento por Classe"
            icon={
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
            info="Renda bruta, IR pago e renda líquida calculados por classe, sobre o patrimônio atual. Correlação entre classes = 0 (MVP)."
            expandable
            noPad
          >
            <div className="p-3">
              <AllocationBreakdown portfolioResult={portfolioResult} patrimonio={inputs.patrimonio} />
            </div>
          </Panel>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-heading mb-1">Alocação não configurada</p>
            <p className="text-xs text-muted max-w-xs">
              Ative e configure a alocação no painel à esquerda para ver o detalhamento por classe
              com IR calculado individualmente.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
