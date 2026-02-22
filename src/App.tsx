import { useState, useEffect, useMemo } from 'react';
import type { Scenario, ScenarioInputs } from './types';
import { loadScenarios, saveScenarios, loadCurrentId, saveCurrentId } from './utils/storage';
import { computeProjection } from './utils/compute';
import ScenarioSelector from './components/ScenarioSelector';
import InputsForm from './components/InputsForm';
import ExpenseEditor from './components/ExpenseEditor';
import KpiCards from './components/KpiCards';
import ProjectionChart from './components/ProjectionChart';
import ProjectionTable from './components/ProjectionTable';

const DEFAULT_INPUTS: ScenarioInputs = {
  patrimonio: 1000000,
  retornoAnual: 14,
  inflacao: 5,
  imposto: 15,
  gastoMensalManual: 10000,
  useCategories: false,
  categories: [
    { id: 'cat1', name: 'Moradia', monthlyValue: 4000 },
    { id: 'cat2', name: 'Alimentação', monthlyValue: 2000 },
    { id: 'cat3', name: 'Saúde', monthlyValue: 1000 },
    { id: 'cat4', name: 'Transporte', monthlyValue: 1500 },
    { id: 'cat5', name: 'Lazer', monthlyValue: 1500 },
  ],
};

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function initInputs(): ScenarioInputs {
  const saved = loadScenarios();
  const id = loadCurrentId();
  if (id) {
    const found = saved.find((s) => s.id === id);
    if (found) return found.inputs;
  }
  return DEFAULT_INPUTS;
}

export default function App() {
  const [scenarios, setScenarios] = useState<Scenario[]>(() => loadScenarios());
  const [currentId, setCurrentId] = useState<string | null>(() => loadCurrentId());
  const [inputs, setInputs] = useState<ScenarioInputs>(initInputs);

  useEffect(() => {
    saveScenarios(scenarios);
  }, [scenarios]);

  useEffect(() => {
    saveCurrentId(currentId);
  }, [currentId]);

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
        r: inputs.retornoAnual / 100,
        i: inputs.inflacao / 100,
        t: inputs.imposto / 100,
        monthlySpend,
        years: 20,
      }),
    [inputs, monthlySpend]
  );

  const currentScenario = scenarios.find((s) => s.id === currentId);
  const currentName = currentScenario?.name ?? '';
  const hasUnsaved =
    currentId != null
      ? JSON.stringify(currentScenario?.inputs) !== JSON.stringify(inputs)
      : true;

  const handleSave = (name: string) => {
    if (currentId) {
      setScenarios((prev) =>
        prev.map((s) => (s.id === currentId ? { ...s, name, inputs } : s))
      );
    } else {
      const id = genId();
      setScenarios((prev) => [...prev, { id, name, inputs }]);
      setCurrentId(id);
    }
  };

  const handleSelect = (id: string) => {
    const found = scenarios.find((s) => s.id === id);
    if (!found) return;
    setCurrentId(id);
    setInputs(found.inputs);
  };

  const handleNew = () => {
    setCurrentId(null);
    setInputs(DEFAULT_INPUTS);
  };

  const handleDuplicate = (id: string) => {
    const found = scenarios.find((s) => s.id === id);
    if (!found) return;
    const newId = genId();
    const dup: Scenario = { ...found, id: newId, name: `${found.name} (cópia)` };
    setScenarios((prev) => [...prev, dup]);
    setCurrentId(newId);
    setInputs(dup.inputs);
  };

  const handleDelete = (id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    if (currentId === id) {
      setCurrentId(null);
      setInputs(DEFAULT_INPUTS);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
              <svg className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-none">Simulador Patrimonial</h1>
              <p className="text-xs text-slate-400 mt-0.5">Planejamento financeiro de longo prazo</p>
            </div>
          </div>
          <ScenarioSelector
            scenarios={scenarios}
            currentId={currentId}
            currentName={currentName}
            hasUnsaved={hasUnsaved}
            onSelect={handleSelect}
            onSave={handleSave}
            onNew={handleNew}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
          />
        </div>
      </header>

      {/* Main layout */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left sidebar — inputs */}
          <aside className="w-full lg:w-96 shrink-0 space-y-4 lg:sticky lg:top-24">
            <InputsForm inputs={inputs} onChange={setInputs} />
            <ExpenseEditor inputs={inputs} onChange={setInputs} />
          </aside>

          {/* Right — outputs */}
          <main className="flex-1 min-w-0 space-y-6">
            {/* Break alert */}
            {projection.brokeYear && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-red-800">Quebra Patrimonial no Ano {projection.brokeYear}</p>
                  <p className="text-sm text-red-600 mt-0.5">
                    Com os parâmetros atuais, o patrimônio se esgota no <strong>ano {projection.brokeYear}</strong>.
                    Considere reduzir os gastos mensais, aumentar o patrimônio inicial ou melhorar o retorno da carteira.
                  </p>
                </div>
              </div>
            )}

            {/* Spend warning */}
            {!projection.brokeYear &&
              monthlySpend * 12 >
                inputs.patrimonio * (inputs.retornoAnual / 100) * (1 - inputs.imposto / 100) && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                  <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.539-1.333-3.308 0L3.732 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-amber-800">Gastos acima do rendimento líquido</p>
                    <p className="text-sm text-amber-700 mt-0.5">
                      Você está consumindo mais do que rende, o que significa que o patrimônio diminuirá com o tempo.
                    </p>
                  </div>
                </div>
              )}

            <KpiCards inputs={inputs} projection={projection} monthlySpend={monthlySpend} />
            <ProjectionChart projection={projection} />
            <ProjectionTable projection={projection} />
          </main>
        </div>
      </div>
    </div>
  );
}
