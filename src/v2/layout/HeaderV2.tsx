/**
 * HeaderV2 — header fixo estilo corretora.
 * Linha 1: Logo, seletor de cenário, ações. Linha 2: KPI bar.
 */
import type { Scenario, ScenarioInputs, ProjectionResult, PortfolioComputedResult, PreservationResult, PreservationConfig } from '../../types';
import ThemeToggle from '../../components/ThemeToggle';
import KpiBar from './KpiBar';

interface Props {
  scenarios: Scenario[];
  currentId: string | null;
  currentName: string;
  hasUnsaved: boolean;
  inputs: ScenarioInputs;
  projection: ProjectionResult;
  monthlySpend: number;
  portfolioResult?: PortfolioComputedResult;
  preservationResult?: PreservationResult;
  onPreservationConfigChange?: (cfg: PreservationConfig) => void;
  compareMode: boolean;
  onCompareToggle: () => void;
  focusMode: boolean;
  onFocusModeToggle: () => void;
  onSelectScenario: (id: string) => void;
  onNewScenario: () => void;
  onSaveScenario: (name: string) => void;
  onExportCurrent: () => void;
  onOpenImport: () => void;
  onOpenSearch: () => void;
  searchQuery: string;
}

export default function HeaderV2({
  scenarios,
  currentId,
  currentName,
  hasUnsaved,
  inputs,
  projection,
  monthlySpend,
  portfolioResult,
  preservationResult,
  onPreservationConfigChange,
  compareMode,
  onCompareToggle,
  focusMode,
  onFocusModeToggle,
  onSelectScenario,
  onNewScenario,
  onSaveScenario,
  onExportCurrent,
  onOpenImport,
  onOpenSearch,
}: Props) {
  return (
    <header className="shrink-0 bg-card border-b border-outline shadow-sm z-20">
      {/* Row 1: nav controls */}
      <div className="flex items-center gap-3 px-3 py-2 border-b border-faint">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-brand-fg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="text-sm font-bold text-heading hidden sm:block">Simulador</span>
        </div>

        <div className="w-px h-5 bg-faint shrink-0" />

        {/* Scenario selector */}
        <div className="flex items-center gap-1.5">
          <select
            value={currentId ?? ''}
            onChange={(e) => e.target.value && onSelectScenario(e.target.value)}
            className="text-sm font-medium bg-input border border-outline rounded-lg px-2.5 py-1.5 text-heading focus:outline-none focus:ring-2 focus:ring-input-ring max-w-[180px] truncate"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {hasUnsaved && (
            <span className="text-[10px] bg-amber-100 dark:bg-ctp-yellow/20 text-amber-600 dark:text-ctp-yellow px-1.5 py-0.5 rounded font-semibold">
              Não salvo
            </span>
          )}
        </div>

        {/* Scenario actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={onNewScenario}
            title="Novo cenário"
            className="h-7 px-2 text-xs rounded-lg border border-outline bg-card-alt hover:bg-card text-muted hover:text-heading transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:block">Novo</span>
          </button>
          <button
            onClick={() => onSaveScenario(currentName)}
            title="Salvar cenário"
            className="h-7 px-2 text-xs rounded-lg border border-outline bg-card-alt hover:bg-card text-muted hover:text-heading transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            <span className="hidden sm:block">Salvar</span>
          </button>
        </div>

        <div className="flex-1" />

        {/* Search */}
        <button
          onClick={onOpenSearch}
          title="Buscar painel / métrica (/) "
          className="h-7 px-2.5 flex items-center gap-2 text-xs text-muted border border-outline rounded-lg hover:bg-card-alt hover:text-heading transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          <span className="hidden md:block text-muted/60">Buscar...</span>
          <kbd className="hidden md:block text-[9px] font-mono bg-card-alt border border-faint px-1 rounded">/</kbd>
        </button>

        {/* Focus mode */}
        <button
          onClick={onFocusModeToggle}
          title="Modo foco (só essencial)"
          className={`h-7 px-2 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
            focusMode
              ? 'bg-brand/10 border-brand/30 text-brand'
              : 'border-outline text-muted hover:bg-card-alt hover:text-heading'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="hidden md:block">Foco</span>
        </button>

        {/* Compare */}
        <button
          onClick={onCompareToggle}
          title="Comparar cenários"
          className={`h-7 px-2 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
            compareMode
              ? 'bg-brand/10 border-brand/30 text-brand'
              : 'border-outline text-muted hover:bg-card-alt hover:text-heading'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
          </svg>
          <span className="hidden md:block">Comparar</span>
        </button>

        {/* Export/Import */}
        <div className="flex items-center gap-1">
          <button
            onClick={onExportCurrent}
            title="Exportar cenário atual"
            className="h-7 px-2 rounded-lg border border-outline text-muted hover:bg-card-alt hover:text-heading transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
          <button
            onClick={onOpenImport}
            title="Importar cenários"
            className="h-7 px-2 rounded-lg border border-outline text-muted hover:bg-card-alt hover:text-heading transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </button>
        </div>

        <ThemeToggle />
      </div>

      {/* Row 2: KPI bar */}
      <div className="px-3 py-1.5">
        <KpiBar
          inputs={inputs}
          projection={projection}
          monthlySpend={monthlySpend}
          portfolioResult={portfolioResult}
          preservationResult={preservationResult}
          onPreservationConfigChange={onPreservationConfigChange}
        />
      </div>
    </header>
  );
}
