/**
 * ParamsSection — Parâmetros básicos do cenário.
 * Combina InputsForm + ExpenseEditor em layout de painel.
 */
import type { ScenarioInputs, PortfolioComputedResult } from '../../types';
import Panel from '../layout/Panel';
import InputsForm from '../../components/InputsForm';
import ExpenseEditor from '../../components/ExpenseEditor';

interface Props {
  inputs: ScenarioInputs;
  onInputsChange: (inputs: ScenarioInputs) => void;
  portfolioResult?: PortfolioComputedResult;
}

export default function ParamsSection({ inputs, onInputsChange, portfolioResult }: Props) {
  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      <div className="w-96 shrink-0 overflow-y-auto">
        <Panel
          title="Parâmetros Gerais"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          }
          info="Parâmetros fundamentais: patrimônio, retorno esperado, inflação, imposto e horizonte. Quando alocação está ativa, retorno e IR são calculados automaticamente."
          noPad
        >
          <div className="p-1">
            <InputsForm inputs={inputs} onChange={onInputsChange} portfolioResult={portfolioResult} />
          </div>
        </Panel>
      </div>

      <div className="flex-1 min-w-0 overflow-y-auto">
        <Panel
          title="Gastos Mensais"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          }
          info="Gasto mensal total usado na projeção. Pode ser manual ou calculado por categorias."
          noPad
        >
          <div className="p-1">
            <ExpenseEditor inputs={inputs} onChange={onInputsChange} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
