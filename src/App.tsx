import { useMemo, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { computeProjection } from './engine/compute';
import { computeMaxMonthlyWithdrawalPreservingRealPower } from './engine/preservation';
import ScenarioSelector from './components/ScenarioSelector';
import InputsForm from './components/InputsForm';
import ExpenseEditor from './components/ExpenseEditor';
import KpiCards from './components/KpiCards';
import ProjectionChart from './components/ProjectionChart';
import ProjectionTable from './components/ProjectionTable';
import ThemeToggle from './components/ThemeToggle';
import ImportExportPanel from './components/ImportExportPanel';
import AssetsPanel from './components/AssetsPanel';
import EventsPanel from './components/EventsPanel';
import MonteCarloPanel from './components/MonteCarloPanel';
import PortfolioPanel from './components/PortfolioPanel';
import GovernancePanel from './components/GovernancePanel';
import FxSafeWithdrawalPanel from './components/FxSafeWithdrawalPanel';
import AllocationBreakdown from './components/AllocationBreakdown';

interface Props {
  onSwitchToV2?: () => void;
}

export default function App({ onSwitchToV2 }: Props = {}) {
  const {
    scenarios,
    currentId,
    inputs,
    setInputs,
    saveScenario: storeSave,
    selectScenario,
    newScenario,
    duplicateScenario,
    deleteScenario,
    exportAll,
    exportCurrent,
    currentScenario,
    hasUnsaved,
  } = useAppStore();

  const [importPanelOpen, setImportPanelOpen] = useState(false);

  const currentScen = currentScenario();
  const currentName = currentScen?.name ?? '';
  const unsaved = hasUnsaved();

  const monthlySpend = useMemo(
    () =>
      inputs.useCategories
        ? inputs.categories.reduce((sum, c) => sum + c.monthlyValue, 0)
        : inputs.gastoMensalManual,
    [inputs]
  );

  const projection = useMemo(
    () =>
      computeProjection({
        P0: inputs.patrimonio,
        // Quando portfolio ativo, o engine usa retorno/IR calculados por classe;
        // r e t manuais são o fallback.
        r: inputs.retornoAnual / 100,
        i: inputs.inflacao / 100,
        t: inputs.imposto / 100,
        feeAnual: (inputs.taxConfig?.feeAnual ?? 0) / 100,
        monthlySpend,
        years: inputs.horizonte ?? 20,
        assets: inputs.assets ?? [],
        events: inputs.events ?? [],
        portfolio: inputs.portfolio,
        safeWithdrawal: inputs.safeWithdrawal,
        auditMode: true,
      }),
    [inputs, monthlySpend]
  );

  // Retorno efetivo bruto usado em avisos/display: calculado se portfolio ativo
  const rEff = inputs.portfolio
    ? (projection.portfolioResult?.portfolioReturnGrossAnnual ?? 0) * 100
    : inputs.retornoAnual;

  // Saque máximo preservando poder de compra
  const preservationResult = useMemo(
    () =>
      computeMaxMonthlyWithdrawalPreservingRealPower({
        P0: inputs.patrimonio,
        r: inputs.retornoAnual / 100,
        i: inputs.inflacao / 100,
        t: inputs.imposto / 100,
        feeAnual: (inputs.taxConfig?.feeAnual ?? 0) / 100,
        assets: inputs.assets ?? [],
        events: inputs.events ?? [],
        portfolio: inputs.portfolio,
        preservationConfig: inputs.preservationConfig,
      }),
    [inputs]
  );

  const handleSave = (name: string) => storeSave(name);

  return (
    <div className="min-h-screen bg-page text-heading">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/90 backdrop-blur border-b border-outline shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-brand rounded-xl flex items-center justify-center shadow-sm">
              <svg className="w-4.5 h-4.5 text-brand-fg" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-heading leading-none">Simulador Patrimonial</h1>
              <p className="text-xs text-muted mt-0.5">Planejamento financeiro de longo prazo</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {onSwitchToV2 && (
              <button
                onClick={onSwitchToV2}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-brand/40 bg-brand/5 text-brand text-xs font-semibold hover:bg-brand/10 transition-colors"
                title="Experimentar a nova interface V2 (bank-like)"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Interface V2
              </button>
            )}
            <ThemeToggle />
            <ScenarioSelector
              scenarios={scenarios}
              currentId={currentId}
              currentName={currentName}
              hasUnsaved={unsaved}
              onSelect={selectScenario}
              onSave={handleSave}
              onNew={newScenario}
              onDuplicate={duplicateScenario}
              onDelete={deleteScenario}
              onExportAll={exportAll}
              onExportCurrent={currentId ? exportCurrent : undefined}
              onImport={() => setImportPanelOpen(true)}
            />
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left sidebar — inputs */}
          <aside className="w-full lg:w-96 shrink-0 space-y-4 lg:sticky lg:top-24">
            <InputsForm inputs={inputs} onChange={setInputs} portfolioResult={projection.portfolioResult} />
            <ExpenseEditor inputs={inputs} onChange={setInputs} />
            <FxSafeWithdrawalPanel inputs={inputs} onChange={setInputs} />
            <PortfolioPanel inputs={inputs} onChange={setInputs} />
            <AssetsPanel inputs={inputs} onChange={setInputs} />
            <EventsPanel inputs={inputs} onChange={setInputs} />
          </aside>

          {/* Right — outputs */}
          <main className="flex-1 min-w-0 space-y-6">
            {/* Break alert */}
            {projection.brokeYear && (
              <div className="bg-red-50 border border-red-200 dark:bg-ctp-red/10 dark:border-ctp-red/30 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 bg-red-100 dark:bg-ctp-red/20 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5 text-red-600 dark:text-ctp-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-red-800 dark:text-ctp-red">Quebra Patrimonial no Ano {projection.brokeYear}</p>
                  <p className="text-sm text-red-600 dark:text-ctp-red/80 mt-0.5">
                    Com os parâmetros atuais, o patrimônio se esgota no <strong>ano {projection.brokeYear}</strong>.
                    Considere reduzir os gastos mensais, aumentar o patrimônio inicial ou melhorar o retorno.
                  </p>
                </div>
              </div>
            )}

            {/* Spend warning */}
            {!projection.brokeYear &&
              monthlySpend * 12 >
                inputs.patrimonio * (rEff / 100) * (1 - inputs.imposto / 100) && (
              <div className="bg-amber-50 border border-amber-200 dark:bg-ctp-yellow/10 dark:border-ctp-yellow/30 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 bg-amber-100 dark:bg-ctp-yellow/20 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5 text-amber-600 dark:text-ctp-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-amber-800 dark:text-ctp-yellow">Gastos acima do rendimento líquido</p>
                  <p className="text-sm text-amber-700 dark:text-ctp-yellow/80 mt-0.5">
                    Você está consumindo mais do que rende — o patrimônio diminuirá com o tempo.
                  </p>
                </div>
              </div>
            )}

            <KpiCards
              inputs={inputs}
              projection={projection}
              monthlySpend={monthlySpend}
              portfolioResult={projection.portfolioResult}
              preservationResult={preservationResult}
              onPreservationConfigChange={(cfg) =>
                setInputs({ ...inputs, preservationConfig: cfg })
              }
            />
            {projection.portfolioResult && (
              <AllocationBreakdown
                portfolioResult={projection.portfolioResult}
                patrimonio={inputs.patrimonio}
              />
            )}
            <ProjectionChart projection={projection} />
            <ProjectionTable projection={projection} />
            <MonteCarloPanel inputs={inputs} monthlySpend={monthlySpend} />
            <GovernancePanel />
          </main>
        </div>
      </div>

      {/* Import/Export Panel */}
      <ImportExportPanel open={importPanelOpen} onClose={() => setImportPanelOpen(false)} />
    </div>
  );
}
