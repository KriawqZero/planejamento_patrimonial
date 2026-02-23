import { create } from 'zustand';
import type { Scenario, ScenarioInputs, GovernanceItem } from '../types';
import { loadScenarios, saveScenarios, loadCurrentId, saveCurrentId } from '../utils/storage';
import {
  exportScenarios,
  downloadExport,
  parseImportFile,
  mergeImport,
  type ImportMode,
  type ImportResult,
} from '../utils/importExport';

// ── Default inputs ────────────────────────────────────────────────

export const DEFAULT_INPUTS: ScenarioInputs = {
  patrimonio: 1_000_000,
  retornoAnual: 14,
  inflacao: 5,
  imposto: 15,
  gastoMensalManual: 10_000,
  useCategories: false,
  categories: [
    { id: 'cat1', name: 'Moradia', monthlyValue: 4_000 },
    { id: 'cat2', name: 'Alimentação', monthlyValue: 2_000 },
    { id: 'cat3', name: 'Saúde', monthlyValue: 1_000 },
    { id: 'cat4', name: 'Transporte', monthlyValue: 1_500 },
    { id: 'cat5', name: 'Lazer', monthlyValue: 1_500 },
  ],
  horizonte: 20,
};

const DEFAULT_GOVERNANCE: GovernanceItem[] = [
  { id: 'g1', category: 'Organização', label: 'Contas separadas por objetivo (reserva, investimento, consumo)', done: false },
  { id: 'g2', category: 'Organização', label: 'Lista atualizada de todas as contas e acessos', done: false },
  { id: 'g3', category: 'Organização', label: 'Senha-mestre em gerenciador seguro', done: false },
  { id: 'g4', category: 'Documentação', label: 'Inventário patrimonial atualizado (bens, investimentos, dívidas)', done: false },
  { id: 'g5', category: 'Documentação', label: 'Testamento ou planejamento sucessório revisado', done: false },
  { id: 'g6', category: 'Documentação', label: 'Lista de beneficiários cadastrada em todas as contas', done: false },
  { id: 'g7', category: 'Segurança', label: 'Autenticação de dois fatores em todas as corretoras e bancos', done: false },
  { id: 'g8', category: 'Segurança', label: 'Backup seguro do inventário e acesso de emergência definido', done: false },
  { id: 'g9', category: 'Revisão', label: 'Revisão anual de alocação e premissas', done: false },
  { id: 'g10', category: 'Revisão', label: 'Revisão semestral de gastos vs projeção', done: false },
];

// ── Id generator ──────────────────────────────────────────────────

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ── Store ─────────────────────────────────────────────────────────

interface AppState {
  scenarios: Scenario[];
  currentId: string | null;
  inputs: ScenarioInputs;
  governance: GovernanceItem[];

  // Computed helpers
  currentScenario: () => Scenario | undefined;
  hasUnsaved: () => boolean;

  // Inputs
  setInputs: (inputs: ScenarioInputs) => void;
  patchInputs: (patch: Partial<ScenarioInputs>) => void;

  // Scenario management
  saveScenario: (name: string) => void;
  selectScenario: (id: string) => void;
  newScenario: () => void;
  duplicateScenario: (id: string) => void;
  deleteScenario: (id: string) => void;

  // Import/Export
  exportAll: () => void;
  exportCurrent: () => void;
  importFromString: (raw: string, mode: ImportMode) => ImportResult;

  // Governance
  toggleGovernanceItem: (id: string) => void;
  setGovernanceNote: (id: string, notes: string) => void;
}

function initInputs(scenarios: Scenario[], id: string | null): ScenarioInputs {
  if (id) {
    const found = scenarios.find((s) => s.id === id);
    if (found) return found.inputs;
  }
  return DEFAULT_INPUTS;
}

export const useAppStore = create<AppState>((set, get) => {
  const initialScenarios = loadScenarios();
  const initialId = loadCurrentId();

  return {
    scenarios: initialScenarios,
    currentId: initialId,
    inputs: initInputs(initialScenarios, initialId),
    governance: DEFAULT_GOVERNANCE,

    currentScenario: () => {
      const { scenarios, currentId } = get();
      return scenarios.find((s) => s.id === currentId);
    },

    hasUnsaved: () => {
      const { scenarios, currentId, inputs } = get();
      if (!currentId) return true;
      const current = scenarios.find((s) => s.id === currentId);
      if (!current) return true;
      return JSON.stringify(current.inputs) !== JSON.stringify(inputs);
    },

    setInputs: (inputs) => set({ inputs }),

    patchInputs: (patch) =>
      set((state) => ({ inputs: { ...state.inputs, ...patch } })),

    saveScenario: (name) => {
      const { currentId, inputs, scenarios } = get();
      const now = new Date().toISOString();

      if (currentId) {
        const updated = scenarios.map((s) =>
          s.id === currentId ? { ...s, name, inputs, updatedAt: now } : s
        );
        set({ scenarios: updated });
        saveScenarios(updated);
      } else {
        const id = genId();
        const newScenario: Scenario = { id, name, inputs, createdAt: now, updatedAt: now };
        const updated = [...scenarios, newScenario];
        set({ scenarios: updated, currentId: id });
        saveScenarios(updated);
        saveCurrentId(id);
      }
    },

    selectScenario: (id) => {
      const { scenarios } = get();
      const found = scenarios.find((s) => s.id === id);
      if (!found) return;
      set({ currentId: id, inputs: found.inputs });
      saveCurrentId(id);
    },

    newScenario: () => {
      set({ currentId: null, inputs: DEFAULT_INPUTS });
      saveCurrentId(null);
    },

    duplicateScenario: (id) => {
      const { scenarios } = get();
      const found = scenarios.find((s) => s.id === id);
      if (!found) return;
      const newId = genId();
      const now = new Date().toISOString();
      const dup: Scenario = {
        ...found,
        id: newId,
        name: `${found.name} (cópia)`,
        createdAt: now,
        updatedAt: now,
      };
      const updated = [...scenarios, dup];
      set({ scenarios: updated, currentId: newId, inputs: dup.inputs });
      saveScenarios(updated);
      saveCurrentId(newId);
    },

    deleteScenario: (id) => {
      const { scenarios, currentId } = get();
      const updated = scenarios.filter((s) => s.id !== id);
      set({ scenarios: updated });
      saveScenarios(updated);

      if (currentId === id) {
        set({ currentId: null, inputs: DEFAULT_INPUTS });
        saveCurrentId(null);
      }
    },

    exportAll: () => {
      const { scenarios } = get();
      const data = exportScenarios(scenarios);
      downloadExport(data);
    },

    exportCurrent: () => {
      const { scenarios, currentId } = get();
      const toExport = currentId
        ? scenarios.filter((s) => s.id === currentId)
        : scenarios;
      const data = exportScenarios(toExport);
      downloadExport(data, `cenario-${currentId ?? 'todos'}-${new Date().toISOString().split('T')[0]}.json`);
    },

    importFromString: (raw, mode) => {
      const result = parseImportFile(raw);
      if (!result.ok || !result.scenarios) return result;

      const { scenarios } = get();
      const merged = mergeImport(scenarios, result.scenarios, mode);
      set({ scenarios: merged });
      saveScenarios(merged);
      return result;
    },

    toggleGovernanceItem: (id) =>
      set((state) => ({
        governance: state.governance.map((g) =>
          g.id === id ? { ...g, done: !g.done } : g
        ),
      })),

    setGovernanceNote: (id, notes) =>
      set((state) => ({
        governance: state.governance.map((g) =>
          g.id === id ? { ...g, notes } : g
        ),
      })),
  };
});
