/**
 * AppV2 — Interface V2 "bank-like".
 * Layout 100vh: Header fixo + Sidebar colapsável + Main com seções.
 * Nenhum scroll global — todo scroll é interno aos painéis.
 */
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { computeProjection } from '../engine/compute';
import { computeMaxMonthlyWithdrawalPreservingRealPower } from '../engine/preservation';
import HeaderV2 from './layout/HeaderV2';
import SidebarV2, { type SectionId } from './layout/SidebarV2';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import OverviewSection from './sections/OverviewSection';
import ParamsSection from './sections/ParamsSection';
import PortfolioSection from './sections/PortfolioSection';
import ProjectionsSection from './sections/ProjectionsSection';
import EventsSection from './sections/EventsSection';
import AssetsSection from './sections/AssetsSection';
import TaxSection from './sections/TaxSection';
import GovernanceSection from './sections/GovernanceSection';
import ScenariosSection from './sections/ScenariosSection';
import ImportExportPanel from '../components/ImportExportPanel';

interface Props {
  onSwitchToV1: () => void;
}

// ── Compare Panel ─────────────────────────────────────────────

function CompareBanner({
  scenarios,
  compareId,
  onChangeCompare,
  onClose,
}: {
  scenarios: import('../types').Scenario[];
  compareId: string | null;
  onChangeCompare: (id: string | null) => void;
  onClose: () => void;
}) {
  return (
    <div className="shrink-0 flex items-center gap-3 px-4 py-2 bg-brand/5 border-b border-brand/20">
      <span className="text-xs font-semibold text-brand">Modo Comparação</span>
      <span className="text-xs text-muted">Cenário B:</span>
      <select
        value={compareId ?? ''}
        onChange={(e) => onChangeCompare(e.target.value || null)}
        className="text-xs bg-input border border-outline rounded-lg px-2 py-1 text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
      >
        <option value="">Selecionar cenário...</option>
        {scenarios.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      <button onClick={onClose} className="ml-auto text-xs text-muted hover:text-red-500 transition-colors">
        Fechar comparação
      </button>
    </div>
  );
}

// ── Search overlay ────────────────────────────────────────────

const SEARCH_ITEMS: { id: SectionId; label: string; keywords: string[] }[] = [
  { id: 'overview', label: 'Visão Geral', keywords: ['visão', 'geral', 'overview', 'resumo', 'home'] },
  { id: 'params', label: 'Parâmetros', keywords: ['parâmetros', 'params', 'configuração', 'patrimônio', 'retorno', 'inflação'] },
  { id: 'portfolio', label: 'Carteira / Alocação', keywords: ['carteira', 'alocação', 'portfolio', 'classes', 'renda fixa', 'ações'] },
  { id: 'projections', label: 'Projeções', keywords: ['projeções', 'tabela', 'monte carlo', 'anos', 'gráfico'] },
  { id: 'events', label: 'Eventos', keywords: ['eventos', 'timeline', 'aporte', 'retirada', 'choque'] },
  { id: 'assets', label: 'Ativos', keywords: ['ativos', 'capex', 'opex', 'imóvel', 'carro', 'runway'] },
  { id: 'taxes', label: 'Impostos & Fees', keywords: ['imposto', 'ir', 'taxa', 'fee', 'câmbio', 'iof', 'saque seguro'] },
  { id: 'governance', label: 'Governança', keywords: ['governança', 'checklist', 'beneficiários', 'auditoria'] },
  { id: 'scenarios', label: 'Cenários', keywords: ['cenários', 'importar', 'exportar', 'comparar'] },
];

function SearchOverlay({
  onSelect,
  onClose,
}: {
  onSelect: (id: SectionId) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = query.trim() === ''
    ? SEARCH_ITEMS
    : SEARCH_ITEMS.filter((item) => {
        const q = query.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          item.keywords.some((k) => k.includes(q))
        );
      });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-card border border-outline rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-faint">
          <svg className="w-4 h-4 text-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar painel ou métrica..."
            className="flex-1 text-sm bg-transparent text-heading outline-none placeholder:text-muted"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filtered.length > 0) {
                onSelect(filtered[0].id);
                onClose();
              }
            }}
          />
          <kbd className="text-[10px] text-muted border border-faint rounded px-1.5 py-0.5">Esc</kbd>
        </div>
        <ul className="py-1 max-h-80 overflow-y-auto">
          {filtered.map((item) => (
            <li key={item.id}>
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-card-alt transition-colors flex items-center gap-3"
                onClick={() => { onSelect(item.id); onClose(); }}
              >
                <span className="text-sm font-medium text-body">{item.label}</span>
                <span className="text-xs text-muted ml-auto">
                  {item.keywords.slice(0, 2).join(', ')}
                </span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="px-4 py-4 text-sm text-muted text-center">Nenhum resultado</li>
          )}
        </ul>
      </div>
    </div>
  );
}

// ── Breadcrumb ────────────────────────────────────────────────

const SECTION_LABELS: Record<SectionId, string> = {
  overview: 'Visão Geral',
  params: 'Parâmetros',
  portfolio: 'Carteira',
  projections: 'Projeções',
  events: 'Eventos',
  assets: 'Ativos',
  taxes: 'Impostos & Fees',
  governance: 'Governança',
  scenarios: 'Cenários',
};

function Breadcrumb({ scenarioName, section }: { scenarioName: string; section: SectionId }) {
  return (
    <div className="flex items-center gap-1.5 px-4 py-1.5 border-b border-faint bg-card-alt/30 shrink-0">
      <span className="text-[11px] text-muted">{scenarioName}</span>
      <svg className="w-3 h-3 text-faint" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
      <span className="text-[11px] font-semibold text-brand">{SECTION_LABELS[section]}</span>
    </div>
  );
}

// ── AppV2 principal ───────────────────────────────────────────

export default function AppV2({ onSwitchToV1 }: Props) {
  const {
    scenarios,
    currentId,
    inputs,
    setInputs,
    saveScenario,
    selectScenario,
    newScenario,
    duplicateScenario,
    deleteScenario,
    exportAll,
    exportCurrent,
    currentScenario,
    hasUnsaved,
  } = useAppStore();

  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Previne scroll global quando V2 está ativo
  useLayoutEffect(() => {
    document.documentElement.classList.add('overflow-hidden');
    document.body.classList.add('overflow-hidden');
    return () => {
      document.documentElement.classList.remove('overflow-hidden');
      document.body.classList.remove('overflow-hidden');
    };
  }, []);

  const currentScen = currentScenario();
  const currentName = currentScen?.name ?? 'Cenário';

  const monthlySpend = useMemo(
    () =>
      inputs.useCategories
        ? inputs.categories.reduce((sum, c) => sum + c.monthlyValue, 0)
        : inputs.gastoMensalManual,
    [inputs],
  );

  const projection = useMemo(
    () =>
      computeProjection({
        P0: inputs.patrimonio,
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
    [inputs, monthlySpend],
  );

  const portfolioResult = projection.portfolioResult;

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
    [inputs],
  );

  // Cenário de comparação
  const compareScen = scenarios.find((s) => s.id === compareId);
  const compareProjection = useMemo(() => {
    if (!compareScen) return null;
    const ci = compareScen.inputs;
    const cms = ci.useCategories
      ? ci.categories.reduce((sum, c) => sum + c.monthlyValue, 0)
      : ci.gastoMensalManual;
    return {
      inputs: ci,
      monthlySpend: cms,
      projection: computeProjection({
        P0: ci.patrimonio,
        r: ci.retornoAnual / 100,
        i: ci.inflacao / 100,
        t: ci.imposto / 100,
        feeAnual: (ci.taxConfig?.feeAnual ?? 0) / 100,
        monthlySpend: cms,
        years: ci.horizonte ?? 20,
        assets: ci.assets ?? [],
        events: ci.events ?? [],
        portfolio: ci.portfolio,
        safeWithdrawal: ci.safeWithdrawal,
        auditMode: false,
      }),
    };
  }, [compareScen]);

  // Atalhos de teclado
  useKeyboardShortcuts({
    onSection: setActiveSection,
    onSearch: () => setSearchOpen(true),
    onFocusMode: () => setFocusMode((v) => !v),
  });

  // Fecha busca ao selecionar seção
  useEffect(() => {
    if (compareMode && !compareId && scenarios.length > 1) {
      setCompareId(scenarios.find((s) => s.id !== currentId)?.id ?? null);
    }
  }, [compareMode, compareId, scenarios, currentId]);

  // Renderiza a seção ativa
  const renderSection = (
    sectionInputs: typeof inputs,
    sectionProjection: typeof projection,
    sectionMonthlySpend: number,
    isCompare: boolean,
  ) => {
    const sectionPortfolioResult = sectionProjection.portfolioResult;

    switch (activeSection) {
      case 'overview':
        return (
          <OverviewSection
            inputs={sectionInputs}
            projection={sectionProjection}
            monthlySpend={sectionMonthlySpend}
            portfolioResult={sectionPortfolioResult}
            focusMode={focusMode}
          />
        );
      case 'params':
        return isCompare ? (
          <div className="flex items-center justify-center h-full text-sm text-muted">
            Edição não disponível no modo comparação
          </div>
        ) : (
          <ParamsSection inputs={inputs} onInputsChange={setInputs} portfolioResult={portfolioResult} />
        );
      case 'portfolio':
        return isCompare ? (
          <PortfolioSection inputs={sectionInputs} onInputsChange={() => {}} portfolioResult={sectionPortfolioResult} />
        ) : (
          <PortfolioSection inputs={inputs} onInputsChange={setInputs} portfolioResult={portfolioResult} />
        );
      case 'projections':
        return (
          <ProjectionsSection
            inputs={sectionInputs}
            projection={sectionProjection}
            monthlySpend={sectionMonthlySpend}
          />
        );
      case 'events':
        return isCompare ? (
          <div className="flex items-center justify-center h-full text-sm text-muted">
            Edição não disponível no modo comparação
          </div>
        ) : (
          <EventsSection inputs={inputs} onInputsChange={setInputs} />
        );
      case 'assets':
        return isCompare ? (
          <AssetsSection inputs={sectionInputs} onInputsChange={() => {}} projection={sectionProjection} monthlySpend={sectionMonthlySpend} />
        ) : (
          <AssetsSection inputs={inputs} onInputsChange={setInputs} projection={projection} monthlySpend={monthlySpend} />
        );
      case 'taxes':
        return isCompare ? (
          <TaxSection inputs={sectionInputs} onInputsChange={() => {}} portfolioResult={sectionPortfolioResult} />
        ) : (
          <TaxSection inputs={inputs} onInputsChange={setInputs} portfolioResult={portfolioResult} />
        );
      case 'governance':
        return <GovernanceSection />;
      case 'scenarios':
        return (
          <ScenariosSection
            scenarios={scenarios}
            currentId={currentId}
            onSelect={selectScenario}
            onNew={newScenario}
            onDuplicate={duplicateScenario}
            onDelete={deleteScenario}
            onSave={saveScenario}
            onExportAll={exportAll}
            onExportCurrent={currentId ? exportCurrent : undefined}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-page text-heading">
      {/* Header */}
      <HeaderV2
        scenarios={scenarios}
        currentId={currentId}
        currentName={currentName}
        hasUnsaved={hasUnsaved()}
        inputs={inputs}
        projection={projection}
        monthlySpend={monthlySpend}
        portfolioResult={portfolioResult}
        preservationResult={preservationResult}
        onPreservationConfigChange={(cfg) =>
          setInputs({ ...inputs, preservationConfig: cfg })
        }
        compareMode={compareMode}
        onCompareToggle={() => setCompareMode((v) => !v)}
        focusMode={focusMode}
        onFocusModeToggle={() => setFocusMode((v) => !v)}
        onSelectScenario={selectScenario}
        onNewScenario={newScenario}
        onSaveScenario={saveScenario}
        onExportCurrent={currentId ? exportCurrent : () => {}}
        onOpenImport={() => setImportOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        searchQuery=""
      />

      {/* Compare banner */}
      {compareMode && (
        <CompareBanner
          scenarios={scenarios}
          compareId={compareId}
          onChangeCompare={setCompareId}
          onClose={() => { setCompareMode(false); setCompareId(null); }}
        />
      )}

      {/* Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <SidebarV2
          active={activeSection}
          onSelect={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          brokeYear={projection.brokeYear}
          hasPortfolio={Boolean(inputs.portfolio)}
          onSwitchToV1={onSwitchToV1}
        />

        {/* Main */}
        <div className="flex flex-1 min-w-0 min-h-0 overflow-hidden flex-col">
          {/* Breadcrumb */}
          <Breadcrumb scenarioName={currentName} section={activeSection} />

          {/* Content */}
          {compareMode && compareProjection ? (
            /* Split view: A | B */
            <div className="flex flex-1 min-h-0 overflow-hidden">
              <div className="flex-1 min-w-0 border-r border-outline overflow-hidden relative">
                <div className="absolute top-2 left-3 z-10 text-[10px] bg-brand/10 text-brand px-2 py-0.5 rounded-full font-semibold border border-brand/20">
                  A — {currentName}
                </div>
                {renderSection(inputs, projection, monthlySpend, false)}
              </div>
              <div className="flex-1 min-w-0 overflow-hidden relative">
                <div className="absolute top-2 left-3 z-10 text-[10px] bg-purple-100 dark:bg-ctp-mauve/20 text-purple-700 dark:text-ctp-mauve px-2 py-0.5 rounded-full font-semibold border border-purple-200 dark:border-ctp-mauve/30">
                  B — {compareScen?.name ?? '—'}
                </div>
                {compareScen
                  ? renderSection(compareProjection.inputs, compareProjection.projection, compareProjection.monthlySpend, true)
                  : (
                    <div className="flex items-center justify-center h-full text-sm text-muted">
                      Selecione o cenário B acima
                    </div>
                  )
                }
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-hidden">
              {renderSection(inputs, projection, monthlySpend, false)}
            </div>
          )}
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <SearchOverlay
          onSelect={(id) => { setActiveSection(id); }}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {/* Import panel */}
      <ImportExportPanel open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
