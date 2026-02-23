import type { ScenarioInputs } from '../../types';
import Panel from '../layout/Panel';
import EventsPanel from '../../components/EventsPanel';

interface Props {
  inputs: ScenarioInputs;
  onInputsChange: (inputs: ScenarioInputs) => void;
}

export default function EventsSection({ inputs, onInputsChange }: Props) {
  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      <div className="w-full max-w-2xl overflow-y-auto">
        <Panel
          title="Linha do Tempo — Eventos"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          info="Eventos alteram a projeção a partir da data configurada: aportes, retiradas, choques de retorno, mudanças de gasto, compra/venda de ativos."
          noPad
        >
          <div className="p-2">
            <EventsPanel inputs={inputs} onChange={onInputsChange} />
          </div>
        </Panel>
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center px-8 text-muted">
        <svg className="w-12 h-12 mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm font-medium">Visualização de impacto em breve</p>
        <p className="text-xs mt-1">Os eventos são aplicados na projeção em ordem cronológica.</p>
      </div>
    </div>
  );
}
