import Panel from '../layout/Panel';
import GovernancePanel from '../../components/GovernancePanel';

export default function GovernanceSection() {
  return (
    <div className="h-full p-3 overflow-y-auto">
      <div className="max-w-3xl">
        <Panel
          title="Governança & Boas Práticas"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
          info="Checklist de organização patrimonial. Não constitui assessoria jurídica, fiscal ou financeira."
          noPad
        >
          <div className="p-3">
            <GovernancePanel />
          </div>
        </Panel>
      </div>
    </div>
  );
}
