import type { Scenario } from '../types';

const SCENARIOS_KEY = 'patrimonial_scenarios';
const CURRENT_ID_KEY = 'patrimonial_current_id';

export function loadScenarios(): Scenario[] {
  try {
    const data = localStorage.getItem(SCENARIOS_KEY);
    return data ? (JSON.parse(data) as Scenario[]) : [];
  } catch {
    return [];
  }
}

export function saveScenarios(scenarios: Scenario[]): void {
  localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios));
}

export function loadCurrentId(): string | null {
  return localStorage.getItem(CURRENT_ID_KEY);
}

export function saveCurrentId(id: string | null): void {
  if (id) {
    localStorage.setItem(CURRENT_ID_KEY, id);
  } else {
    localStorage.removeItem(CURRENT_ID_KEY);
  }
}
